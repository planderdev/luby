"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicCampaign, revalidatePublicCreator } from "@/lib/cache/public-revalidate";
import { authErrorMessage } from "@/lib/auth-errors";
import { dbErrorMessage, dbErrorWith } from "@/lib/db-errors";
import { createClient } from "@/lib/supabase/server";
import type { Precheck } from "@/lib/ai/campaign-precheck";

async function ensureOperator() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "로그인이 필요합니다.", supabase, user: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "operator") {
    return { ok: false as const, error: "권한이 없습니다.", supabase, user };
  }
  return { ok: true as const, supabase, user };
}

export async function approveUser(
  profileId: string,
  decision: "approve" | "reject"
): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };

  if (decision === "approve") {
    const { error } = await guard.supabase
      .from("profiles")
      .update({
        approved: true,
        approved_at: new Date().toISOString(),
        approved_by: guard.user.id,
      })
      .eq("id", profileId);
    if (error) return { ok: false, error: dbErrorMessage(error) };
  } else {
    // For reject, we just leave them unapproved. In real product we'd flag/email them.
    const { error } = await guard.supabase
      .from("profiles")
      .update({ approved: false })
      .eq("id", profileId);
    if (error) return { ok: false, error: dbErrorMessage(error) };
  }

  revalidatePath("/dashboard/operator/users");
  revalidatePath("/dashboard");
  revalidatePublicCreator(profileId); // 승인 여부가 공개 프로필 노출 조건이다
  return { ok: true };
}

/**
 * 회원 일괄 승인 — 승인 대기 탭에서 체크한 회원을 한 번에.
 * 최대 100명, 이미 승인된 행은 건드리지 않음 (approved=false 조건).
 */
export async function approveUsersBulk(
  profileIds: string[]
): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };

  const ids = [...new Set(profileIds)].filter(Boolean).slice(0, 100);
  if (ids.length === 0) return { ok: false, error: "선택된 회원이 없습니다." };

  const { data, error } = await guard.supabase
    .from("profiles")
    .update({
      approved: true,
      approved_at: new Date().toISOString(),
      approved_by: guard.user.id,
    })
    .in("id", ids)
    .eq("approved", false)
    .neq("role", "operator")
    .select("id");
  if (error) return { ok: false, error: dbErrorMessage(error) };

  revalidatePath("/dashboard/operator/users");
  revalidatePath("/dashboard");
  for (const row of data ?? []) revalidatePublicCreator(row.id);
  return { ok: true, count: data?.length ?? 0 };
}

export async function decideCampaign(
  campaignId: string,
  decision: "open" | "rejected",
  /** 반려 시 수정 요청 사항(광고주에게 전달). 10자 이상 필수 */
  note?: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };

  const now = new Date().toISOString();
  let error: { message: string } | null = null;
  if (decision === "open") {
    ({ error } = await guard.supabase
      .from("campaigns")
      .update({ status: "open", approved_at: now, approved_by: guard.user.id, reviewed_at: now, reviewed_by: guard.user.id, review_note: null })
      .eq("id", campaignId));
  } else {
    const text = (note ?? "").trim();
    if (text.length < 10) return { ok: false, error: "반려 사유(수정 요청 사항)를 10자 이상 적어주세요. 광고주가 그대로 받아봅니다." };
    ({ error } = await guard.supabase
      .from("campaigns")
      .update({ status: "rejected", review_note: text.slice(0, 2000), reviewed_at: now, reviewed_by: guard.user.id })
      .eq("id", campaignId));
  }
  if (error) return { ok: false, error: dbErrorMessage(error) };

  revalidatePath("/dashboard/operator/campaigns");
  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  revalidatePublicCampaign(campaignId); // 검수 결과는 공개 페이지·디렉터리에 즉시 반영
  return { ok: true };
}

// 출금 처리는 SECURITY DEFINER 함수가 운영자 권한 검증 + 지급/환불을 원자적으로 수행
export async function processWithdrawal(
  withdrawalId: string,
  approve: boolean,
  rejectReason?: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };

  const { error } = await guard.supabase.rpc("process_point_withdrawal", {
    p_withdrawal_id: withdrawalId,
    p_approve: approve,
    p_reject_reason: rejectReason?.trim().slice(0, 500),
  });

  if (error) {
    return { ok: false, error: "처리에 실패했습니다. 이미 처리된 신청인지 확인해주세요." };
  }

  revalidatePath("/dashboard/operator/withdrawals");
  revalidatePath("/dashboard/points");
  return { ok: true };
}

/** 운영자: 캠페인 AI 사전 점검 실행 → 결과를 campaigns.ai_precheck 에 저장 */
export async function precheckCampaignAction(
  campaignId: string,
  force = false
): Promise<{ ok: true; result: Precheck; checkedAt: string } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const supabase = guard.supabase;

  const { data: c } = await supabase
    .from("campaigns")
    .select("id, title, business_name, industry_brief, point_amount, recruit_count, recruit_start, recruit_end, category_id, promotion_type_id, ai_precheck, ai_prechecked_at")
    .eq("id", campaignId)
    .maybeSingle();
  if (!c) return { ok: false, error: "캠페인을 찾을 수 없습니다." };
  if (!force && c.ai_precheck && c.ai_prechecked_at) {
    return { ok: true, result: c.ai_precheck as Precheck, checkedAt: c.ai_prechecked_at };
  }

  const { runCampaignPrecheck } = await import("@/lib/ai/precheck-run");
  return runCampaignPrecheck(supabase, campaignId, { userId: guard.user?.id ?? null });
}

/** 운영자: 캠페인 강제 매칭용 크리에이터 검색 */
export async function searchCreatorsForCampaign(campaignId: string, query: string) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const { data, error } = await guard.supabase.rpc("operator_search_creators_for_campaign", {
    p_campaign_id: campaignId,
    p_query: query.trim() || null,
    p_limit: 20,
  });
  if (error) return { ok: false as const, error: dbErrorMessage(error) };
  return { ok: true as const, rows: data ?? [] };
}

/** 운영자: 캠페인에 크리에이터 강제 배정(선정) */
export async function forceMatchCreators(campaignId: string, influencerIds: string[], note?: string) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  if (influencerIds.length === 0) return { ok: false as const, error: "배정할 크리에이터를 선택하세요." };
  const { data, error } = await guard.supabase.rpc("operator_force_match", {
    p_campaign_id: campaignId,
    p_influencer_ids: influencerIds,
    p_note: note?.trim() || null,
  });
  if (error) return { ok: false as const, error: dbErrorMessage(error) };
  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  const r = data as { assigned: number; skipped: { id: string; reason: string }[] };
  return { ok: true as const, assigned: r.assigned, skipped: r.skipped ?? [] };
}

/**
 * 운영자: 제출 콘텐츠 대신 검수(승인·수정 요청).
 * 운영자가 대신 등록했거나 광고주가 한 번도 로그인하지 않은 캠페인만 된다 — 범위·포인트 지급·운영 기록은
 * DB 함수 operator_review_submission 이 다시 확인하고 처리한다.
 */
export async function reviewSubmissionOnBehalf(
  campaignId: string,
  submissionId: string,
  decision: "approve" | "revision",
  feedback?: string
): Promise<{ ok: true; points: number } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const trimmed = (feedback ?? "").trim();
  if (decision === "revision" && !trimmed) return { ok: false, error: "수정 요청 사유를 입력해 주세요." };
  const { data, error } = await guard.supabase.rpc("operator_review_submission", {
    p_submission_id: submissionId,
    p_decision: decision,
    p_feedback: decision === "revision" ? trimmed.slice(0, 1000) : null,
  });
  if (error) return { ok: false, error: dbErrorMessage(error) };
  revalidatePath(`/dashboard/campaigns/${campaignId}`);
  revalidatePath("/dashboard/applications");
  return { ok: true, points: Number((data as { points?: number } | null)?.points ?? 0) };
}

/**
 * 운영자: 회원 추가(초대). Supabase Admin API 로 계정 생성 + 초대 메일(비밀번호 설정 링크).
 * 역할별 메타데이터를 넣어 handle_new_user 트리거가 프로필/광고주·크리에이터 행을 생성한다.
 * 크리에이터는 운영자가 만든 것이므로 바로 승인. 초대 메일 발송이 실패해도 계정은 생성됨(비밀번호 재설정으로 안내 가능).
 */
/**
 * 아직 로그인한 적 없는 회원에게 비밀번호 설정 메일을 다시 보낸다.
 * (일괄 등록으로 만든 계정은 확인 메일이 나가지 않아 사용자가 들어올 방법이 없다)
 */
export async function resendInvite(profileId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const { data: profile } = await guard.supabase.from("profiles").select("email, name").eq("id", profileId).maybeSingle();
  if (!profile?.email) return { ok: false, error: "회원을 찾을 수 없어요." };
  // 반송(하드 바운스) 주소는 Resend 가 버린다 — 보내 봐야 한도만 쓰고 운영자는 보냈다고 착각한다
  const { data: bouncedOne } = await guard.supabase.rpc("operator_bounced_ids", { p_ids: [profileId] });
  if (((bouncedOne ?? []) as string[]).length > 0) return { ok: false, error: "이 주소는 반송된 적이 있어 메일이 차단돼 있어요. 회원 상세에서 실제 이메일로 바꾼 뒤 보내 주세요." };
  // 오타·메일을 받을 수 없는 도메인은 보내면 바로 반송된다
  const { undeliverableReasons } = await import("@/lib/email-deliverability");
  const why = (await undeliverableReasons([profile.email])).get(profile.email.toLowerCase());
  if (why) return { ok: false, error: `보내지 않았어요 — ${why}. 회원 상세에서 실제 이메일로 바꾼 뒤 보내 주세요.` };

  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://luby.im").replace(/\/$/, "");
  // 이미 계정이 있으므로 초대가 아니라 "비밀번호 설정(복구)" 메일을 보낸다
  const { error } = await admin.auth.resetPasswordForEmail(profile.email, { redirectTo: `${site}/reset-password` });
  if (error) return { ok: false, error: authErrorMessage(error, "메일 발송에 실패했어요. 잠시 후 다시 시도해 주세요.") };

  await guard.supabase.from("member_notes").insert({ profile_id: profileId, author_id: guard.user.id, body: "비밀번호 설정 메일 재발송" });
  revalidatePath("/dashboard/operator/users");
  return { ok: true };
}

/**
 * 미로그인 회원 여러 명에게 비밀번호 설정 메일을 순차 발송한다.
 * 메일 발송 한도(SMTP)에 걸리면 그 지점에서 멈추고 결과를 돌려준다 — 나중에 이어서 다시 보내면 된다.
 */
/** 미로그인 탭 — 이메일 인증을 안 누른 가입자에게 Supabase 가입 인증 메일을 다시 보낸다(운영자 클릭, 일괄). */
export async function resendConfirmationBulk(profileIds: string[]): Promise<
  { ok: true; sent: number; failed: { name: string; error: string }[]; stopped: boolean } | { ok: false; error: string }
> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const ids = [...new Set(profileIds)].filter((id) => /^[0-9a-f-]{36}$/.test(id)).slice(0, 100);
  if (ids.length === 0) return { ok: false, error: "보낼 대상이 없어요." };

  // 지금도 미인증인 회원만 (목록이 오래된 경우 대비 — 인증을 마친 사람에게 보내면 혼란)
  const { data: unconfirmed } = await guard.supabase.rpc("operator_unconfirmed_ids", { p_ids: ids });
  const targets = new Set((unconfirmed ?? []) as string[]);
  const { data: bouncedRows } = await guard.supabase.rpc("operator_bounced_ids", { p_ids: ids });
  const bounced = new Set((bouncedRows ?? []) as string[]);
  const { data: rows } = await guard.supabase.from("profiles").select("id, email, name").in("id", ids);
  const undeliverable = await (await import("@/lib/email-deliverability")).undeliverableReasons((rows ?? []).map((r) => r.email ?? "").filter(Boolean));

  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const failed: { name: string; error: string }[] = [];
  let sent = 0;
  let stopped = false;

  for (const row of rows ?? []) {
    if (!targets.has(row.id) || !row.email) continue;
    if (bounced.has(row.id)) { failed.push({ name: row.name ?? row.email, error: "메일 반송 주소라 제외했어요" }); continue; }
    { const why = undeliverable.get(row.email.toLowerCase()); if (why) { failed.push({ name: row.name ?? row.email, error: `보내지 않음 — ${why}` }); continue; } }
    const { error } = await admin.auth.resend({ type: "signup", email: row.email });
    if (error) {
      const msg = authErrorMessage(error, "메일 발송에 실패했어요.");
      failed.push({ name: row.name ?? row.email, error: msg });
      if (/한도|잦아요|초 후에/.test(msg)) { stopped = true; break; }
      continue;
    }
    sent += 1;
    await guard.supabase.from("member_notes").insert({ profile_id: row.id, author_id: guard.user.id, body: "가입 인증 메일 재발송(일괄)" });
    await new Promise((r) => setTimeout(r, 400)); // 발송 한도 완화
  }

  await guard.supabase.rpc("push_notification_self_safe", {
    p_user: guard.user.id,
    p_type: "operator_notice",
    p_title: `인증 메일 ${sent}건 발송${failed.length ? ` · 실패 ${failed.length}` : ""}`,
    p_body: stopped ? "발송 한도에 걸려 중단했어요. 잠시 후 남은 인원에게 다시 보내주세요." : "회원이 인증 링크를 누르면 미로그인 목록에서 빠집니다.",
    p_link: "/dashboard/operator/users?filter=never",
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true, sent, failed, stopped };
}

/**
 * 인플루언서 탭 — 승인 크리에이터 중 내 채널·분야·지역에 맞는 모집 중 캠페인이 있는데 응모하지 않은 사람에게
 * '모집 중 캠페인 안내'(nudge_open_campaigns, reminders 카테고리)를 보낸다. 발송은 DB 함수(service_role)가 하고
 * 이메일·푸시는 알림 웹훅이 이어받는다. 같은 사람에게는 14일 안에 다시 보내지 않는다. (2026-10-07, 운영자 클릭 발송)
 */
export async function sendOpenCampaignNudges(): Promise<{ ok: true; sent: number } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const { data, error } = await admin.rpc("send_open_campaign_nudges", { p_dry_run: false, p_cooldown_days: 14 });
  if (error) return { ok: false, error: `발송에 실패했어요: ${error.message}` };
  const sent = Number((data as { rule: string; targets: number }[] | null)?.[0]?.targets ?? 0);
  await guard.supabase.rpc("push_notification_self_safe", {
    p_user: guard.user.id,
    p_type: "operator_notice",
    p_title: `모집 중 캠페인 안내 ${sent}명 발송`,
    p_body: sent > 0 ? "앱 알림·푸시·이메일(리마인더 수신 설정)로 나갑니다. 같은 사람에게는 14일 뒤부터 다시 보낼 수 있어요." : "지금은 안내할 대상이 없어요(모두 응모했거나 14일 안에 이미 받았어요).",
    p_link: "/dashboard/operator/users?filter=influencer",
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true, sent };
}

export async function resendInviteBulk(profileIds: string[]): Promise<
  { ok: true; sent: number; failed: { name: string; error: string }[]; stopped: boolean } | { ok: false; error: string }
> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const ids = [...new Set(profileIds)].filter((id) => /^[0-9a-f-]{36}$/.test(id)).slice(0, 100);
  if (ids.length === 0) return { ok: false, error: "보낼 대상이 없어요." };

  // 실제로 아직 로그인한 적 없는 회원만 (목록이 오래된 경우 대비)
  const { data: never } = await guard.supabase.rpc("operator_never_signed_in", { p_ids: ids });
  const targets = new Set(((never ?? []) as { id: string }[]).map((r) => r.id));
  const { data: bouncedRows } = await guard.supabase.rpc("operator_bounced_ids", { p_ids: ids });
  const bounced = new Set((bouncedRows ?? []) as string[]);
  const { data: rows } = await guard.supabase.from("profiles").select("id, email, name").in("id", ids);
  const undeliverable = await (await import("@/lib/email-deliverability")).undeliverableReasons((rows ?? []).map((r) => r.email ?? "").filter(Boolean));

  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://luby.im").replace(/\/$/, "");
  const failed: { name: string; error: string }[] = [];
  let sent = 0;
  let stopped = false;

  for (const row of rows ?? []) {
    if (!targets.has(row.id) || !row.email) continue;
    if (bounced.has(row.id)) { failed.push({ name: row.name ?? row.email, error: "메일 반송 주소라 제외했어요" }); continue; }
    { const why = undeliverable.get(row.email.toLowerCase()); if (why) { failed.push({ name: row.name ?? row.email, error: `보내지 않음 — ${why}` }); continue; } }
    const { error } = await admin.auth.resetPasswordForEmail(row.email, { redirectTo: `${site}/reset-password` });
    if (error) {
      const msg = authErrorMessage(error, "메일 발송에 실패했어요.");
      failed.push({ name: row.name ?? row.email, error: msg });
      // 발송 한도에 걸리면 이후 시도도 모두 실패하므로 중단
      if (/한도|잦아요|초 후에/.test(msg)) { stopped = true; break; }
      continue;
    }
    sent += 1;
    await guard.supabase.from("member_notes").insert({ profile_id: row.id, author_id: guard.user.id, body: "비밀번호 설정 메일 재발송(일괄)" });
    await new Promise((r) => setTimeout(r, 400)); // 발송 한도 완화
  }

  await guard.supabase.rpc("push_notification_self_safe", {
    p_user: guard.user.id,
    p_type: "operator_notice",
    p_title: `초대 메일 ${sent}건 발송${failed.length ? ` · 실패 ${failed.length}` : ""}`,
    p_body: stopped ? "발송 한도에 걸려 중단했어요. 잠시 후 남은 인원에게 다시 보내주세요." : "회원 관리 > 미로그인 탭에서 확인하세요.",
    p_link: "/dashboard/operator/users?filter=never",
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true, sent, failed, stopped };
}

export async function inviteMember(input: {
  email: string;
  name: string;
  role: "advertiser" | "influencer";
  advertiserKind?: "brand" | "agency";
  companyName?: string;
  businessNumber?: string;
  regionId?: string | null;
  channelTypeId?: string | null;
  channelUrl?: string;
  categoryIds?: string[];
  phone?: string;
  /** invite = 초대 메일(비밀번호 설정 링크) · temp = 임시 비밀번호 자동 생성 · manual = 운영자가 비밀번호 직접 지정 */
  mode?: "invite" | "temp" | "manual";
  password?: string;
  /** 하위 호환 */
  sendInvite?: boolean;
}): Promise<{ ok: true; id: string; invited: boolean; tempPassword?: string } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "이메일 형식이 올바르지 않습니다." };
  if (!input.name.trim()) return { ok: false, error: "이름을 입력하세요." };
  if (input.role === "advertiser" && !input.companyName?.trim()) return { ok: false, error: "회사·상호명(대행사명)을 입력하세요." };
  if (input.role === "advertiser") {
    const d0 = (input.businessNumber ?? "").replace(/-/g, "");
    if (!/^\d{10}$/.test(d0)) return { ok: false, error: "사업자등록번호는 숫자 10자리로 입력해주세요. (예: 123-45-67890)" };
  }

  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const { data: exists } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
  if (exists) return { ok: false, error: "이미 가입된 이메일입니다." };

  const meta: Record<string, string> = { role: input.role, name: input.name.trim() };
  if (input.phone?.trim()) meta.phone = input.phone.trim();
  if (input.role === "advertiser") {
    meta.company_name = input.companyName!.trim();
    meta.advertiser_kind = input.advertiserKind === "agency" ? "agency" : "brand";
    const d = (input.businessNumber ?? "").replace(/-/g, "");
    if (d) {
      if (!/^\d{10}$/.test(d)) return { ok: false, error: "사업자등록번호는 숫자 10자리여야 합니다." };
      meta.business_number = `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
    }
  } else {
    if (input.regionId) meta.region_id = input.regionId;
    if (input.channelTypeId && input.channelUrl?.trim()) {
      meta.channel_type_id = input.channelTypeId;
      meta.channel_url = input.channelUrl.trim();
    }
    if (input.categoryIds?.length) meta.category_ids = input.categoryIds.slice(0, 3).join(",");
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://luby.im";
  const mode: "invite" | "temp" | "manual" = input.mode ?? (input.sendInvite === false ? "temp" : "invite");
  let userId: string | null = null;
  let invited = false;
  let tempPassword: string | undefined;

  if (mode === "manual") {
    const pwd = input.password ?? "";
    if (pwd.length < 8) return { ok: false, error: "비밀번호는 8자 이상이어야 합니다." };
    if (!/[0-9]/.test(pwd) || !/[A-Za-z]/.test(pwd)) return { ok: false, error: "비밀번호는 영문과 숫자를 포함해야 합니다." };
    const { data, error } = await admin.auth.admin.createUser({ email, password: pwd, email_confirm: true, user_metadata: meta });
    if (error) return { ok: false, error: dbErrorWith("생성 실패", error) };
    userId = data.user.id;
  } else if (mode === "invite") {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: meta, redirectTo: `${siteUrl}/reset-password` });
    if (error) return { ok: false, error: dbErrorWith("초대 실패", error) };
    userId = data.user.id;
    invited = true;
  } else {
    // 초대 메일 없이 임시 비밀번호로 생성 (운영자가 직접 전달)
    const { randomBytes } = await import("node:crypto");
    const alpha = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    const b = randomBytes(14);
    let s = "";
    for (const x of b) s += alpha[x % alpha.length];
    tempPassword = `${s.slice(0, 5)}-${s.slice(5, 10)}-${s.slice(10)}!`;
    const { data, error } = await admin.auth.admin.createUser({ email, password: tempPassword, email_confirm: true, user_metadata: meta });
    if (error) return { ok: false, error: dbErrorWith("생성 실패", error) };
    userId = data.user.id;
  }

  if (input.role === "influencer" && userId) {
    await admin.from("profiles").update({ approved: true, approved_at: new Date().toISOString(), approved_by: guard.user.id }).eq("id", userId);
  }
  await guard.supabase.rpc("push_notification_self_safe", {
    p_user: guard.user.id,
    p_type: "operator_notice",
    p_title: `회원 추가 완료 — ${input.name.trim()}`,
    p_body: `${email} (${input.role === "advertiser" ? (input.advertiserKind === "agency" ? "대행사" : "광고주") : "크리에이터"})${invited ? " · 초대 메일 발송" : mode === "manual" ? " · 비밀번호 직접 지정" : " · 임시 비밀번호 생성"}`,
    p_link: "/dashboard/operator/users?filter=all",
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true, id: userId!, invited, tempPassword };
}

/** 운영자: 회원 메모 추가 */
export async function addMemberNote(profileId: string, body: string, pinned = false) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const text = body.trim();
  if (!text) return { ok: false as const, error: "메모 내용을 입력하세요." };
  const { error } = await guard.supabase.from("member_notes").insert({ profile_id: profileId, author_id: guard.user.id, body: text.slice(0, 2000), pinned });
  if (error) return { ok: false as const, error: dbErrorMessage(error) };
  revalidatePath(`/dashboard/operator/users/${profileId}`);
  return { ok: true as const };
}
/** 운영자: 회원 메모 삭제 (작성자 본인 또는 아무 운영자) */
export async function deleteMemberNote(noteId: string, profileId: string) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const { error } = await guard.supabase.from("member_notes").delete().eq("id", noteId);
  if (error) return { ok: false as const, error: dbErrorMessage(error) };
  revalidatePath(`/dashboard/operator/users/${profileId}`);
  return { ok: true as const };
}
/** 운영자: 회원 태그 설정 */
export async function setMemberTags(profileId: string, tags: string[]) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const { data, error } = await guard.supabase.rpc("set_member_tags", { p_profile_id: profileId, p_tags: tags });
  if (error) return { ok: false as const, error: dbErrorMessage(error) };
  revalidatePath(`/dashboard/operator/users/${profileId}`);
  revalidatePath("/dashboard/operator/users");
  return { ok: true as const, tags: (data ?? []) as string[] };
}

export type PlanPeriod = "30" | "90" | "365" | "none" | "date";

/**
 * 총운영관리자: 회원 플랜 강제 설정(FREE/BUSINESS/ENTERPRISE). 권한·사유·만료일 검사와 감사 기록·광고주 알림은
 * RPC operator_set_plan 이 한다(일반 운영자는 DB 에서 거절). date 는 그날 23:59:59(KST)까지.
 */
export async function setMemberPlan(
  profileId: string,
  input: { tier: "free" | "business" | "enterprise"; period: PlanPeriod; date?: string; reason: string; notify: boolean },
): Promise<{ ok: true; planName: string; expiresAt: string | null } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };

  let expiresAt: string | null = null;
  if (input.tier !== "free") {
    if (input.period === "date") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) return { ok: false, error: "만료일을 선택해 주세요." };
      expiresAt = new Date(`${input.date}T23:59:59+09:00`).toISOString();
    } else if (input.period !== "none") {
      expiresAt = new Date(Date.now() + Number(input.period) * 24 * 60 * 60 * 1000).toISOString();
    }
  }

  const { data, error } = await guard.supabase.rpc("operator_set_plan", {
    p_advertiser: profileId,
    p_tier: input.tier,
    p_expires_at: expiresAt,
    p_reason: input.reason,
    p_notify: input.notify,
  });
  if (error) return { ok: false, error: dbErrorMessage(error) };
  const r = (data ?? {}) as { plan_name?: string; expires_at?: string | null };
  revalidatePath(`/dashboard/operator/users/${profileId}`);
  revalidatePath("/dashboard/operator/audit");
  return { ok: true, planName: r.plan_name ?? input.tier.toUpperCase(), expiresAt: r.expires_at ?? null };
}

/**
 * 총운영관리자: 결제 전액 환불(토스 결제 취소). 토스 취소가 성공해야만 '취소'로 기록하고, 선택 시 FREE 전환·정기결제 해지,
 * 운영 기록(payment_refunded)·광고주 알림까지 record_payment_refund 가 한다. 흐름은 lib/payments/refund.ts
 */
export async function refundPaymentAction(
  paymentId: string,
  input: { reason: string; downgrade: boolean },
): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const { data: isSuper } = await guard.supabase.rpc("is_super_operator");
  if (isSuper !== true) return { ok: false, error: "총운영관리자만 환불할 수 있습니다." };
  // 서버 전용 모듈은 동적 import(이 파일을 렌더 시험이 불러올 때 깨지지 않게)
  const [{ getAdminSupabase }, { cancelTossPayment }, { refundPayment }] = await Promise.all([
    import("@/lib/supabase/admin"),
    import("@/lib/payments/toss"),
    import("@/lib/payments/refund"),
  ]);
  const admin = getAdminSupabase();
  const r = await refundPayment(paymentId, input, {
    load: async (id) => (await admin.from("payments").select("id, status, payment_key, kind, method, amount").eq("id", id).maybeSingle()).data,
    cancel: cancelTossPayment,
    record: async (id, reason, raw, downgrade) => {
      const { error } = await admin.rpc("record_payment_refund", { p_payment_id: id, p_actor: guard.user.id, p_reason: reason, p_raw: raw as import("@/lib/database.types").Json | null, p_downgrade: downgrade });
      return error ? { error: error.message } : {};
    },
  });
  if (r.ok) {
    revalidatePath("/dashboard/operator/payments");
    revalidatePath("/dashboard/operator/audit");
  }
  return r;
}

/**
 * 운영자: 채널 본인 인증 승인 — 캡처에서 인증 코드·팔로워를 확인한 뒤. 팔로워 수는 운영자가 확인한 값으로 확정('운영자 확인').
 * 신뢰 칸은 DB 트리거가 크리에이터 쓰기를 막아 service_role 로 쓴다. 운영 기록 + 크리에이터 알림.
 */
export async function approveChannelVerification(channelId: string, followers: number): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const n = Math.min(2_000_000_000, Math.max(0, Math.floor(Number(followers) || 0)));
  const now = new Date().toISOString();
  const { data: ch, error } = await admin
    .from("influencer_channels")
    .update({
      verified: true,
      verify_status: "verified",
      verify_method: "operator",
      verified_at: now,
      verified_by: guard.user.id,
      verify_note: null,
      followers: n,
      stats_source: "operator",
      stats_updated_at: now,
    })
    .eq("id", channelId)
    .eq("verify_status", "pending")
    .select("influencer_id, handle, url, channel_types(name)")
    .maybeSingle();
  if (error) return { ok: false, error: dbErrorMessage(error) };
  if (!ch) return { ok: false, error: "이미 처리된 요청이에요." };
  const typeName = (ch.channel_types as unknown as { name: string } | null)?.name ?? "채널";
  await auditChannel(admin, guard.user.id, "channel_verified", ch.influencer_id, { channel: typeName, handle: ch.handle ?? ch.url, followers: n });
  await admin.from("notifications").insert({
    user_id: ch.influencer_id,
    type: "channel_verified",
    title: "채널 인증이 완료됐어요 ✓",
    body: `${typeName} 채널이 운영자 확인으로 인증됐어요. 광고주에게 ‘확인’ 표시로 보여요.`,
    link: "/dashboard/settings#channels",
  });
  revalidatePath("/dashboard/operator/users");
  revalidatePublicCreator(ch.influencer_id);
  return { ok: true };
}

/** 운영자: 채널 본인 인증 반려 — 사유는 크리에이터에게 알림으로 간다(코드가 안 보임·팔로워가 다름 등) */
export async function rejectChannelVerification(channelId: string, reason: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const why = reason.trim().slice(0, 200);
  if (why.length < 2) return { ok: false, error: "반려 사유를 적어 주세요." };
  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const { data: ch, error } = await admin
    .from("influencer_channels")
    .update({ verify_status: "rejected", verify_note: why })
    .eq("id", channelId)
    .eq("verify_status", "pending")
    .select("influencer_id, handle, url, channel_types(name)")
    .maybeSingle();
  if (error) return { ok: false, error: dbErrorMessage(error) };
  if (!ch) return { ok: false, error: "이미 처리된 요청이에요." };
  const typeName = (ch.channel_types as unknown as { name: string } | null)?.name ?? "채널";
  await auditChannel(admin, guard.user.id, "channel_verify_rejected", ch.influencer_id, { channel: typeName, handle: ch.handle ?? ch.url, reason: why });
  await admin.from("notifications").insert({
    user_id: ch.influencer_id,
    type: "channel_verify_rejected",
    title: "채널 인증이 반려됐어요",
    body: `${typeName} 채널 — 사유: ${why}. 설정에서 다시 요청할 수 있어요.`,
    link: "/dashboard/settings#channels",
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function auditChannel(admin: any, actor: string, action: string, influencerId: string, meta: Record<string, unknown>) {
  const { data: p } = await admin.from("profiles").select("name, email").eq("id", influencerId).maybeSingle();
  await admin.from("operator_audit_log").insert({
    actor_id: actor,
    action,
    target_type: "profile",
    target_id: influencerId,
    target_label: `${p?.name ?? ""} <${p?.email ?? ""}>`.slice(0, 120),
    meta,
  });
}

/** 운영자: 미인증 채널이 있는 크리에이터에게 '채널 본인 인증' 안내(앱·푸시·이메일 리마인더). 30일 안에 받은 사람·확인 중·데모 제외 */
export async function sendChannelVerifyNudges(): Promise<{ ok: true; sent: number } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const { data, error } = await guard.supabase.rpc("send_channel_verify_nudges", { p_dry_run: false, p_cooldown_days: 30 });
  if (error) return { ok: false, error: `발송에 실패했어요: ${dbErrorMessage(error)}` };
  const sent = Number(data?.[0]?.targets ?? 0);
  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  await getAdminSupabase().from("operator_audit_log").insert({
    actor_id: guard.user.id,
    action: "channel_verify_nudge_sent",
    target_type: "profile",
    target_id: null,
    target_label: `채널 인증 안내 ${sent}명`,
    meta: { sent },
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true, sent };
}

/** 운영자: 세금계산서 발행 완료 처리 (홈택스/API 로 발행 후 표시 → 광고주 알림·감사 로그) */
export async function markTaxInvoiceIssued(paymentId: string, note?: string) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const { error } = await guard.supabase.rpc("mark_tax_invoice_issued", { p_payment_id: paymentId, p_note: note?.trim() || null });
  if (error) return { ok: false as const, error: dbErrorMessage(error) };
  revalidatePath("/dashboard/operator/payments");
  return { ok: true as const };
}

/** 대량 등록 1단계: 파일 파싱·검증 미리보기 (생성 안 함) */
export async function previewMemberImport(formData: FormData) {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false as const, error: "파일을 선택하세요." };
  if (file.size > 2 * 1024 * 1024) return { ok: false as const, error: "파일은 2MB 이하여야 합니다." };
  const [{ data: regions }, { data: channelTypes }, { data: categories }] = await Promise.all([
    guard.supabase.from("regions").select("id, name").eq("active", true),
    guard.supabase.from("channel_types").select("id, name, slug").eq("active", true),
    guard.supabase.from("categories").select("id, name").eq("active", true),
  ]);
  const { parseMemberFile } = await import("@/lib/member-import");
  const parsed = parseMemberFile(await file.arrayBuffer(), { regions: regions ?? [], channelTypes: channelTypes ?? [], categories: categories ?? [] });
  if (parsed.headerError) return { ok: false as const, error: parsed.headerError };
  // 기존 가입 이메일 표시
  const emails = parsed.rows.map((r) => r.email).filter(Boolean);
  const { data: existing } = emails.length ? await guard.supabase.from("profiles").select("email").in("email", emails) : { data: [] };
  const exists = new Set((existing ?? []).map((e) => e.email.toLowerCase()));
  for (const r of parsed.rows) if (exists.has(r.email)) r.errors.push("이미 가입된 이메일");
  if (parsed.rows.length > 300) return { ok: false as const, error: "한 번에 300명까지 등록할 수 있습니다." };
  return { ok: true as const, rows: parsed.rows };
}

/** 대량 등록 2단계: 검증 통과 행 생성. mode 는 비밀번호 열이 비어 있는 행에 적용 */
export async function commitMemberImport(rows: import("@/lib/member-import").ImportRow[], mode: "invite" | "temp") {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  const results: { email: string; name: string; role: string; status: "created" | "invited" | "failed"; password?: string; error?: string }[] = [];
  for (const r of rows) {
    if (r.errors.length || !r.role) { results.push({ email: r.email, name: r.name, role: r.role ?? "", status: "failed", error: r.errors.join("; ") }); continue; }
    const res = await inviteMember({
      email: r.email, name: r.name, role: r.role, advertiserKind: r.advertiserKind, companyName: r.companyName, businessNumber: r.businessNumber,
      regionId: r.regionId, channelTypeId: r.channelTypeId, channelUrl: r.channelUrl, categoryIds: r.categoryIds, phone: r.phone,
      mode: r.password ? "manual" : mode, password: r.password || undefined,
    });
    if (!res.ok) results.push({ email: r.email, name: r.name, role: r.role, status: "failed", error: res.error });
    else results.push({ email: r.email, name: r.name, role: r.role === "advertiser" ? (r.advertiserKind === "agency" ? "대행사" : "광고주") : "크리에이터", status: res.invited ? "invited" : "created", password: res.tempPassword ?? (r.password || undefined) });
  }
  await guard.supabase.rpc("push_notification_self_safe", {
    p_user: guard.user.id, p_type: "operator_notice",
    p_title: `대량 등록 완료 — 성공 ${results.filter((x) => x.status !== "failed").length} · 실패 ${results.filter((x) => x.status === "failed").length}`,
    p_body: "회원 관리에서 확인하세요.", p_link: "/dashboard/operator/users?filter=all",
  });
  revalidatePath("/dashboard/operator/users");
  return { ok: true as const, results };
}

/** 회원 관리 '메일 반송' 탭 — Resend 차단 목록을 지금 바로 다시 가져온다(평소엔 매일 09:10 자동). */
export async function syncSuppressionsNow(): Promise<{ ok: true; total: number; removed: number } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const { syncResendSuppressions } = await import("@/lib/resend-suppressions");
  try {
    const r = await syncResendSuppressions(getAdminSupabase(), process.env.RESEND_API_KEY);
    revalidatePath("/dashboard/operator/users");
    return { ok: true, total: r.upserted, removed: r.removed };
  } catch (e) {
    console.error("[syncSuppressionsNow]", e instanceof Error ? e.message : e);
    return { ok: false, error: "Resend 차단 목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

/**
 * 운영자가 회원의 로그인 이메일을 바꾼다 — 일괄 등록 때 잘못 들어간(반송된) 주소를 실제 주소로 고치는 용도.
 * 인증 완료 상태로 바꾸고(email_confirm), 운영자·데모 계정은 바꾸지 않는다. 바꾼 뒤 미로그인이면 초대 메일을 다시 보내면 된다.
 */
export async function changeMemberEmail(
  profileId: string,
  newEmailRaw: string,
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const guard = await ensureOperator();
  if (!guard.ok) return { ok: false, error: guard.error };
  if (!/^[0-9a-f-]{36}$/.test(profileId)) return { ok: false, error: "회원을 찾을 수 없어요." };
  const email = newEmailRaw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: "이메일 형식을 확인해 주세요." };
  const { suggestEmail } = await import("@/lib/email-typo");
  const suggestion = suggestEmail(email);
  if (suggestion) return { ok: false, error: `오타 같아요. 혹시 ${suggestion} 아닌가요? 맞는 주소로 다시 입력해 주세요.` };

  const { getAdminSupabase } = await import("@/lib/supabase/admin");
  const admin = getAdminSupabase();
  const { data: target } = await admin.from("profiles").select("id, email, role, name, is_demo").eq("id", profileId).maybeSingle();
  if (!target) return { ok: false, error: "회원을 찾을 수 없어요." };
  if (target.role === "operator") return { ok: false, error: "운영자 계정의 이메일은 여기서 바꿀 수 없어요." };
  if (target.is_demo || email.endsWith("@ruby-ai.kr")) return { ok: false, error: "데모 계정 주소는 바꿀 수 없어요." };
  if ((target.email ?? "").toLowerCase() === email) return { ok: false, error: "지금 주소와 같아요." };

  const { getSuppression } = await import("@/lib/resend-suppressions");
  if (await getSuppression(admin, email)) return { ok: false, error: "이 주소도 반송 목록에 있어요. 다른 주소를 확인해 주세요." };
  const { data: dup } = await admin.from("profiles").select("id").ilike("email", email).neq("id", profileId).limit(1);
  if ((dup ?? []).length > 0) return { ok: false, error: "이미 다른 회원이 쓰는 주소예요." };

  const { error: authErr } = await admin.auth.admin.updateUserById(profileId, { email, email_confirm: true });
  if (authErr) return { ok: false, error: authErrorMessage(authErr, "이메일을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.") };
  const { error: profErr } = await admin.from("profiles").update({ email }).eq("id", profileId);
  if (profErr) return { ok: false, error: dbErrorWith("로그인 이메일은 바뀌었지만 회원 정보 반영에 실패했어요", profErr) };

  await guard.supabase.from("member_notes").insert({
    profile_id: profileId,
    author_id: guard.user.id,
    body: `로그인 이메일 변경: ${target.email ?? "-"} → ${email}`,
  });
  revalidatePath("/dashboard/operator/users");
  revalidatePath(`/dashboard/operator/users/${profileId}`);
  return { ok: true, email };
}
