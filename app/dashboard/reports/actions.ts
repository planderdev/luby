"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbErrorWith } from "@/lib/db-errors";
import { asUuid } from "@/lib/query-params";
import type { ReviewImportRow } from "@/lib/review-report-import";
import { normalizeCountry } from "@/lib/review-countries";
import { cleanRowInput, type ReportRowInput } from "@/lib/review-report-row";
import { cleanMonthInput, MAX_MONTH_ENTRIES, type ReportMonthInput } from "@/lib/review-report-month";
import { cleanProofInput, cleanProofMeta, isProofPathOf, MAX_PROOF_BYTES, MAX_PROOFS, PROOF_BUCKET, proofContentType, type ReportProofInput } from "@/lib/review-report-proof";

/**
 * 결과 보고서 — 리뷰 링크 엑셀로 '강제' 생성하는 보고서의 서버 액션.
 * 광고주(본인 소유)·운영자만. RLS 가 같은 기준을 DB 층에서 한 번 더 지킨다.
 * 미리보기(파싱) → 생성/행 교체 → 공유 링크 /r/<token>.
 */
export type ReviewReportInput = {
  title: string;
  business_name: string;
  campaign_id: string | null;
  period_start: string | null;
  period_end: string | null;
  recruit_count: number | null;
  memo: string | null;
  /** 광고비(원)·매장 클릭·예약 — 게시물이 아니라 보고서 전체에 붙는 값. 비우면 보고서에 '미측정' */
  ad_spend: number | null;
  store_clicks: number | null;
  bookings: number | null;
};

const MAX_ROWS = 500;

type Guard =
  | { ok: true; supabase: Awaited<ReturnType<typeof createClient>>; userId: string; role: "advertiser" | "operator" }
  | { ok: false; error: string };

async function guard(): Promise<Guard> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인이 필요합니다." };
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (me?.role !== "advertiser" && me?.role !== "operator") return { ok: false, error: "광고주·운영자만 결과 보고서를 만들 수 있습니다." };
  return { ok: true, supabase, userId: user.id, role: me.role };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** 선택 입력 숫자 — 비었으면 null(미측정), 0 이상의 정수가 아니면 false */
function optionalCount(v: unknown, max: number): number | null | false {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : false;
}
function cleanInput(raw: ReviewReportInput): { ok: true; value: ReviewReportInput } | { ok: false; error: string } {
  const title = (raw.title ?? "").trim();
  if (!title) return { ok: false, error: "보고서 제목을 입력해주세요." };
  if (title.length > 120) return { ok: false, error: "제목은 120자 이내로 입력해주세요." };
  const business_name = (raw.business_name ?? "").trim().slice(0, 120);
  const campaign_id = raw.campaign_id ? asUuid(raw.campaign_id) : null;
  if (raw.campaign_id && !campaign_id) return { ok: false, error: "연결할 캠페인이 올바르지 않습니다." };
  const period_start = raw.period_start && DATE.test(raw.period_start) ? raw.period_start : null;
  const period_end = raw.period_end && DATE.test(raw.period_end) ? raw.period_end : null;
  if (period_start && period_end && period_start > period_end) return { ok: false, error: "기간의 시작일이 종료일보다 늦습니다." };
  let recruit_count: number | null = null;
  if (raw.recruit_count != null && raw.recruit_count !== ("" as unknown)) {
    const n = Number(raw.recruit_count);
    if (!Number.isInteger(n) || n < 0 || n > 100000) return { ok: false, error: "모집 인원은 0 이상의 정수로 입력해주세요." };
    recruit_count = n;
  }
  const memo = (raw.memo ?? "").trim().slice(0, 1000) || null;
  const ad_spend = optionalCount(raw.ad_spend, 100_000_000_000);
  if (ad_spend === false) return { ok: false, error: "광고비는 0 이상의 숫자(원)로 입력해주세요." };
  const store_clicks = optionalCount(raw.store_clicks, 2_000_000_000);
  if (store_clicks === false) return { ok: false, error: "매장 클릭 수는 0 이상의 정수로 입력해주세요." };
  const bookings = optionalCount(raw.bookings, 2_000_000_000);
  if (bookings === false) return { ok: false, error: "예약 수는 0 이상의 정수로 입력해주세요." };
  return { ok: true, value: { title, business_name, campaign_id, period_start, period_end, recruit_count, memo, ad_spend, store_clicks, bookings } };
}

type RowPayload = {
  seq: number;
  channel: string;
  creator_name: string | null;
  creator_url: string | null;
  post_url: string;
  posted_at: string | null;
  followers: number | null;
  likes: number | null;
  comments: number | null;
  views: number | null;
  impressions: number | null;
  saves: number | null;
  shares: number | null;
  note: string | null;
  country: string | null;
};
const clampCount = (n: number | null | undefined) => (n == null || !Number.isFinite(n) ? null : Math.max(0, Math.min(2_000_000_000, Math.round(n))));
const clip = (s: string | null | undefined, max: number) => {
  const v = (s ?? "").trim();
  return v ? v.slice(0, max) : null;
};
function cleanRows(rows: ReviewImportRow[]): { ok: true; rows: RowPayload[] } | { ok: false; error: string } {
  if (!Array.isArray(rows)) return { ok: false, error: "행 데이터가 없습니다." };
  const valid = rows.filter((r) => r && (!r.errors || r.errors.length === 0) && typeof r.post_url === "string" && /^https?:\/\//i.test(r.post_url));
  if (valid.length === 0) return { ok: false, error: "등록할 수 있는 리뷰 링크가 없습니다." };
  if (valid.length > MAX_ROWS) return { ok: false, error: `한 번에 ${MAX_ROWS}행까지 등록할 수 있습니다.` };
  const seqs = valid.map((r) => r.seq);
  const keepSeq = seqs.every((s) => Number.isInteger(s) && s > 0) && new Set(seqs).size === seqs.length;
  return {
    ok: true,
    rows: valid.map((r, i) => ({
      seq: keepSeq ? r.seq : i + 1,
      channel: (clip(String(r.channel ?? ""), 40) ?? "other").toLowerCase(),
      creator_name: clip(r.creator_name, 120),
      creator_url: r.creator_url && /^https?:\/\//i.test(r.creator_url) ? r.creator_url.slice(0, 2000) : null,
      post_url: r.post_url!.slice(0, 2000),
      posted_at: r.posted_at && DATE.test(r.posted_at) ? r.posted_at : null,
      followers: clampCount(r.followers),
      likes: clampCount(r.likes),
      comments: clampCount(r.comments),
      views: clampCount(r.views),
      impressions: clampCount(r.impressions),
      saves: clampCount(r.saves),
      shares: clampCount(r.shares),
      note: clip(r.note, 500),
      country: normalizeCountry(r.country ?? null),
    })),
  };
}

async function ensureCampaignAccess(g: Extract<Guard, { ok: true }>, campaignId: string | null) {
  if (!campaignId) return null;
  const { data: camp } = await g.supabase.from("campaigns").select("id, advertiser_id").eq("id", campaignId).maybeSingle();
  if (!camp) return "연결할 캠페인을 찾을 수 없습니다.";
  if (g.role !== "operator" && camp.advertiser_id !== g.userId) return "내 캠페인만 연결할 수 있습니다.";
  return null;
}

export async function previewReviewReport(formData: FormData, sheet?: string) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false as const, error: "파일을 선택하세요." };
  if (file.size > 3 * 1024 * 1024) return { ok: false as const, error: "파일은 3MB 이하여야 합니다." };
  const { parseReviewReportFile } = await import("@/lib/review-report-import");
  let parsed;
  try {
    parsed = parseReviewReportFile(await file.arrayBuffer(), sheet);
  } catch {
    return { ok: false as const, error: "파일을 읽지 못했습니다. 엑셀(.xlsx)·CSV 파일인지 확인해주세요." };
  }
  if (parsed.error) return { ok: false as const, error: parsed.error, sheets: parsed.sheets, sheet: parsed.sheet };
  if (parsed.rows.length > MAX_ROWS) return { ok: false as const, error: `한 번에 ${MAX_ROWS}행까지 등록할 수 있습니다. (${parsed.rows.length}행)`, sheets: parsed.sheets, sheet: parsed.sheet };
  return { ok: true as const, sheets: parsed.sheets, sheet: parsed.sheet, mode: parsed.mode, rows: parsed.rows };
}

export async function createReviewReport(input: ReviewReportInput, rows: ReviewImportRow[]) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const ci = cleanInput(input);
  if (!ci.ok) return { ok: false as const, error: ci.error };
  const cr = cleanRows(rows);
  if (!cr.ok) return { ok: false as const, error: cr.error };
  const campErr = await ensureCampaignAccess(g, ci.value.campaign_id);
  if (campErr) return { ok: false as const, error: campErr };

  const { data: report, error } = await g.supabase
    .from("review_reports")
    .insert({ ...ci.value, owner_id: g.userId })
    .select("id, token")
    .single();
  if (error || !report) return { ok: false as const, error: dbErrorWith("보고서를 만들지 못했습니다", error) };
  const { error: rowErr } = await g.supabase.from("review_report_rows").insert(cr.rows.map((r) => ({ ...r, report_id: report.id })));
  if (rowErr) {
    await g.supabase.from("review_reports").delete().eq("id", report.id); // 수동 롤백
    return { ok: false as const, error: dbErrorWith("리뷰 링크를 저장하지 못했습니다", rowErr) };
  }
  revalidatePath("/dashboard/reports");
  if (ci.value.campaign_id) revalidatePath(`/dashboard/campaigns/${ci.value.campaign_id}`);
  return { ok: true as const, id: report.id, token: report.token, count: cr.rows.length };
}

export async function updateReviewReport(id: string, input: ReviewReportInput) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  const ci = cleanInput(input);
  if (!ci.ok) return { ok: false as const, error: ci.error };
  const campErr = await ensureCampaignAccess(g, ci.value.campaign_id);
  if (campErr) return { ok: false as const, error: campErr };
  const { data, error } = await g.supabase.from("review_reports").update(ci.value).eq("id", rid).select("id").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("저장하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };
  revalidatePath("/dashboard/reports");
  revalidatePath(`/dashboard/reports/${rid}`);
  return { ok: true as const };
}

export async function replaceReviewReportRows(id: string, rows: ReviewImportRow[]) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  const cr = cleanRows(rows);
  if (!cr.ok) return { ok: false as const, error: cr.error };
  const { data: own } = await g.supabase.from("review_reports").select("id").eq("id", rid).maybeSingle();
  if (!own) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };
  // 기존 행을 백업해 두고 교체 — 새 행 저장이 실패하면 되돌린다
  const { data: backup } = await g.supabase
    .from("review_report_rows")
    .select("seq, channel, creator_name, creator_url, post_url, posted_at, followers, likes, comments, views, impressions, saves, shares, note, country")
    .eq("report_id", rid);
  const { error: delErr } = await g.supabase.from("review_report_rows").delete().eq("report_id", rid);
  if (delErr) return { ok: false as const, error: dbErrorWith("기존 행을 지우지 못했습니다", delErr) };
  const { error } = await g.supabase.from("review_report_rows").insert(cr.rows.map((r) => ({ ...r, report_id: rid })));
  if (error) {
    if (backup?.length) await g.supabase.from("review_report_rows").insert(backup.map((r) => ({ ...r, report_id: rid })));
    return { ok: false as const, error: dbErrorWith("리뷰 링크를 저장하지 못했습니다", error) };
  }
  await g.supabase.from("review_reports").update({ updated_at: new Date().toISOString() }).eq("id", rid);
  revalidatePath("/dashboard/reports");
  revalidatePath(`/dashboard/reports/${rid}`);
  return { ok: true as const, count: cr.rows.length };
}

/** 행을 고치거나 더한 뒤 — 보고서의 '갱신' 날짜를 올리고 목록·편집 화면을 새로 그린다 */
async function touchReport(g: Extract<Guard, { ok: true }>, rid: string) {
  await g.supabase.from("review_reports").update({ updated_at: new Date().toISOString() }).eq("id", rid);
  revalidatePath("/dashboard/reports");
  revalidatePath(`/dashboard/reports/${rid}`);
}

/**
 * 한 행(게시물) 직접 수정 — 엑셀을 다시 올리지 않고 수치·링크·게시일을 고친다.
 * 빈 수치는 null(미측정)로 저장한다. 순번(seq)은 그대로.
 */
export async function updateReviewReportRow(id: string, rowId: string, input: ReportRowInput) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  const xid = asUuid(rowId);
  if (!rid || !xid) return { ok: false as const, error: "행을 찾을 수 없습니다." };
  const c = cleanRowInput(input);
  if (!c.ok) return { ok: false as const, error: c.error, field: c.field };

  const { data: cur } = await g.supabase.from("review_report_rows").select("id, post_url").eq("id", xid).eq("report_id", rid).maybeSingle();
  if (!cur) return { ok: false as const, error: "행을 찾을 수 없거나 권한이 없습니다." };
  if (cur.post_url !== c.value.post_url) {
    // 링크를 바꿀 때만 — 같은 게시물이 두 번 실리면 합계가 두 번 잡힌다
    const { data: dup } = await g.supabase.from("review_report_rows").select("seq").eq("report_id", rid).eq("post_url", c.value.post_url).neq("id", xid).limit(1);
    if (dup?.length) return { ok: false as const, error: `이미 등록된 리뷰 링크입니다 (#${dup[0].seq}).`, field: "post_url" as const };
  }
  const { data, error } = await g.supabase.from("review_report_rows").update(c.value).eq("id", xid).eq("report_id", rid).select("id").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("저장하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "행을 찾을 수 없거나 권한이 없습니다." };
  await touchReport(g, rid);
  return { ok: true as const };
}

/** 한 행(게시물) 추가 — 순번은 마지막 번호 다음. 보고서당 500행까지 */
export async function addReviewReportRow(id: string, input: ReportRowInput) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  const c = cleanRowInput(input);
  if (!c.ok) return { ok: false as const, error: c.error, field: c.field };
  const { data: own } = await g.supabase.from("review_reports").select("id").eq("id", rid).maybeSingle();
  if (!own) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };

  // 순번 충돌(동시에 두 사람이 추가)은 한 번 더 읽어 다시 시도한다
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data: existing, error: readErr } = await g.supabase.from("review_report_rows").select("seq, post_url").eq("report_id", rid);
    if (readErr) return { ok: false as const, error: dbErrorWith("기존 행을 읽지 못했습니다", readErr) };
    const rows = existing ?? [];
    if (rows.length >= MAX_ROWS) return { ok: false as const, error: `보고서 하나에 ${MAX_ROWS}행까지 등록할 수 있습니다.` };
    const dup = rows.find((r) => r.post_url === c.value.post_url);
    if (dup) return { ok: false as const, error: `이미 등록된 리뷰 링크입니다 (#${dup.seq}).`, field: "post_url" as const };
    const seq = rows.reduce((m, r) => Math.max(m, r.seq), 0) + 1;
    const { error } = await g.supabase.from("review_report_rows").insert({ ...c.value, report_id: rid, seq });
    if (!error) {
      await touchReport(g, rid);
      return { ok: true as const, seq };
    }
    if (error.code !== "23505" || attempt === 1) return { ok: false as const, error: dbErrorWith("추가하지 못했습니다", error) };
  }
  return { ok: false as const, error: "추가하지 못했습니다. 잠시 후 다시 시도해주세요." };
}

export async function deleteReviewReportRow(id: string, rowId: string) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  const xid = asUuid(rowId);
  if (!rid || !xid) return { ok: false as const, error: "행을 찾을 수 없습니다." };
  const { error } = await g.supabase.from("review_report_rows").delete().eq("id", xid).eq("report_id", rid);
  if (error) return { ok: false as const, error: dbErrorWith("삭제하지 못했습니다", error) };
  revalidatePath(`/dashboard/reports/${rid}`);
  return { ok: true as const };
}

/**
 * 월별 운영 지표 한 줄 저장 — 광고비·체험단 방문·매장 클릭·예약을 (달, 채널)마다 적는다.
 * entryId 가 없으면 새 줄. 같은 달·같은 채널은 한 줄만(DB 유니크) — 겹치면 고치라고 알려준다.
 */
export async function saveReviewReportMonth(id: string, entryId: string | null, input: ReportMonthInput) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  const eid = entryId ? asUuid(entryId) : null;
  if (entryId && !eid) return { ok: false as const, error: "고칠 줄을 찾을 수 없습니다." };
  const c = cleanMonthInput(input);
  if (!c.ok) return { ok: false as const, error: c.error, field: c.field };
  const { data: own } = await g.supabase.from("review_reports").select("id").eq("id", rid).maybeSingle();
  if (!own) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };

  const clash = { ok: false as const, error: "같은 달·같은 채널의 줄이 이미 있습니다. 목록에서 그 줄을 눌러 고쳐주세요.", field: "month" as const };
  if (eid) {
    const { data, error } = await g.supabase.from("review_report_months").update(c.value).eq("id", eid).eq("report_id", rid).select("id").maybeSingle();
    if (error) return error.code === "23505" ? clash : { ok: false as const, error: dbErrorWith("저장하지 못했습니다", error) };
    if (!data) return { ok: false as const, error: "고칠 줄을 찾을 수 없거나 권한이 없습니다." };
  } else {
    const { count, error: countErr } = await g.supabase.from("review_report_months").select("id", { count: "exact", head: true }).eq("report_id", rid);
    if (countErr) return { ok: false as const, error: dbErrorWith("기존 값을 읽지 못했습니다", countErr) };
    if ((count ?? 0) >= MAX_MONTH_ENTRIES) return { ok: false as const, error: `보고서 하나에 ${MAX_MONTH_ENTRIES}줄까지 적을 수 있습니다.` };
    const { error } = await g.supabase.from("review_report_months").insert({ ...c.value, report_id: rid });
    if (error) return error.code === "23505" ? clash : { ok: false as const, error: dbErrorWith("추가하지 못했습니다", error) };
  }
  await touchReport(g, rid);
  return { ok: true as const };
}

export async function deleteReviewReportMonth(id: string, entryId: string) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  const eid = asUuid(entryId);
  if (!rid || !eid) return { ok: false as const, error: "지울 줄을 찾을 수 없습니다." };
  const { data, error } = await g.supabase.from("review_report_months").delete().eq("id", eid).eq("report_id", rid).select("id").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("삭제하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "지울 줄을 찾을 수 없거나 권한이 없습니다." };
  await touchReport(g, rid);
  return { ok: true as const };
}

/**
 * 증빙 자료(플랫폼 통계 캡처) 한 장 등록.
 * 파일은 브라우저가 비공개 버킷 report-proofs/{보고서 id}/ 에 먼저 올리고(저장소 권한이 소유자·운영자만 허용),
 * 여기서는 그 경로가 이 보고서의 것인지, 실제로 올라간 이미지인지 확인한 뒤 줄을 만든다.
 */
export async function addReviewReportProof(
  id: string,
  file: { path: string; width?: number | null; height?: number | null },
  input: ReportProofInput,
) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  const missing = { ok: false as const, error: "올린 파일을 찾을 수 없습니다. 다시 올려주세요." };
  if (!isProofPathOf(file?.path, rid)) return missing;
  const c = cleanProofInput(input);
  if (!c.ok) return { ok: false as const, error: c.error, field: c.field };
  const { data: own } = await g.supabase.from("review_reports").select("id").eq("id", rid).maybeSingle();
  if (!own) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };

  const { count, error: countErr } = await g.supabase.from("review_report_proofs").select("id", { count: "exact", head: true }).eq("report_id", rid);
  if (countErr) return { ok: false as const, error: dbErrorWith("기존 자료를 읽지 못했습니다", countErr) };
  if ((count ?? 0) >= MAX_PROOFS) return { ok: false as const, error: `증빙 자료는 보고서 하나에 ${MAX_PROOFS}장까지 올릴 수 있습니다.` };

  // 실제로 올라간 파일인지 내 권한으로 확인한다 — 없는 파일·볼 수 없는 파일이면 실패. 용량·형식은 저장소가 알려준 값을 쓴다
  const { data: info, error: infoErr } = await g.supabase.storage.from(PROOF_BUCKET).info(file.path);
  if (infoErr || !info) return missing;
  const size = typeof info.size === "number" ? info.size : null;
  if (size != null && size > MAX_PROOF_BYTES) return { ok: false as const, error: "파일이 너무 큽니다. 4MB 이하로 올려주세요." };
  if (info.contentType && info.contentType !== proofContentType(file.path)) return { ok: false as const, error: "JPG·PNG·WebP 이미지만 올릴 수 있습니다." };

  const meta = cleanProofMeta({ width: file.width, height: file.height, bytes: size });
  const { data, error } = await g.supabase
    .from("review_report_proofs")
    .insert({ report_id: rid, path: file.path, ...c.value, ...meta })
    .select("id")
    .maybeSingle();
  if (error) return { ok: false as const, error: error.code === "23505" ? "이미 등록된 파일입니다." : dbErrorWith("등록하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "등록하지 못했습니다. 다시 시도해주세요." };
  await touchReport(g, rid);
  return { ok: true as const, id: data.id };
}

/** 증빙 자료의 설명·채널·달 수정 — 파일은 그대로 */
export async function updateReviewReportProof(id: string, proofId: string, input: ReportProofInput) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  const pid = asUuid(proofId);
  if (!rid || !pid) return { ok: false as const, error: "고칠 자료를 찾을 수 없습니다." };
  const c = cleanProofInput(input);
  if (!c.ok) return { ok: false as const, error: c.error, field: c.field };
  const { data, error } = await g.supabase.from("review_report_proofs").update(c.value).eq("id", pid).eq("report_id", rid).select("id").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("저장하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "고칠 자료를 찾을 수 없거나 권한이 없습니다." };
  await touchReport(g, rid);
  return { ok: true as const };
}

/** 증빙 자료 한 장 삭제 — 줄을 지운 뒤 파일도 지운다(파일 삭제가 실패해도 보고서에서는 이미 빠졌다) */
export async function deleteReviewReportProof(id: string, proofId: string) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  const pid = asUuid(proofId);
  if (!rid || !pid) return { ok: false as const, error: "지울 자료를 찾을 수 없습니다." };
  const { data, error } = await g.supabase.from("review_report_proofs").delete().eq("id", pid).eq("report_id", rid).select("path").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("삭제하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "지울 자료를 찾을 수 없거나 권한이 없습니다." };
  if (isProofPathOf(data.path, rid)) {
    const { error: rmErr } = await g.supabase.storage.from(PROOF_BUCKET).remove([data.path]);
    if (rmErr) console.error("[report-proofs] 파일 삭제 실패", rid, rmErr.message);
  }
  await touchReport(g, rid);
  return { ok: true as const };
}

export async function setReviewReportPublic(id: string, on: boolean) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  const { data, error } = await g.supabase.from("review_reports").update({ is_public: on }).eq("id", rid).select("id").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("변경하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };
  revalidatePath("/dashboard/reports");
  revalidatePath(`/dashboard/reports/${rid}`);
  return { ok: true as const };
}

export async function deleteReviewReport(id: string) {
  const g = await guard();
  if (!g.ok) return { ok: false as const, error: g.error };
  const rid = asUuid(id);
  if (!rid) return { ok: false as const, error: "보고서를 찾을 수 없습니다." };
  // 증빙 자료 파일 경로를 먼저 읽어 둔다 — 보고서가 지워지면 줄도 함께 지워져(FK) 경로를 알 수 없다
  const { data: proofs } = await g.supabase.from("review_report_proofs").select("path").eq("report_id", rid);
  const { data, error } = await g.supabase.from("review_reports").delete().eq("id", rid).select("id, campaign_id").maybeSingle();
  if (error) return { ok: false as const, error: dbErrorWith("삭제하지 못했습니다", error) };
  if (!data) return { ok: false as const, error: "보고서를 찾을 수 없거나 권한이 없습니다." };
  // 보고서가 사라진 뒤에는 내 권한으로 그 폴더를 지울 수 없다(저장소 권한이 '소유한 보고서의 폴더'를 본다).
  // 삭제가 내 권한으로 성공했으니, 이 보고서 폴더 안의 경로만 서버 권한으로 지운다. 실패해도 보고서 삭제는 끝난 것으로 본다.
  const paths = (proofs ?? []).map((p) => p.path).filter((p) => isProofPathOf(p, rid));
  if (paths.length > 0) {
    try {
      const { getAdminSupabase } = await import("@/lib/supabase/admin");
      const { error: rmErr } = await getAdminSupabase().storage.from(PROOF_BUCKET).remove(paths);
      if (rmErr) console.error("[report-proofs] 보고서 삭제 뒤 파일 정리 실패", rid, rmErr.message);
    } catch (e) {
      console.error("[report-proofs] 보고서 삭제 뒤 파일 정리 실패", rid, e instanceof Error ? e.message : e);
    }
  }
  revalidatePath("/dashboard/reports");
  if (data.campaign_id) revalidatePath(`/dashboard/campaigns/${data.campaign_id}`);
  return { ok: true as const };
}
