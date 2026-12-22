/**
 * 연락 불가 광고주 알림 대신 전달(2026-10-11).
 *
 * 운영자가 일괄 등록하거나 대신 캠페인을 올린 광고주 중에는 메일 주소가 없는 주소(하드 바운스 → Resend 차단)이거나
 * 한 번도 로그인하지 않은 계정이 있다. 이들에게 '새 응모자' '콘텐츠 제출' 같은 처리할 일이 생겨도 아무도 모른다.
 * 그런 알림이 생기면 실제 운영자 전원에게 같은 내용을 '[대신 확인]' 알림으로 한 번 더 만든다(앱·푸시·메일은 기존 웹훅이 이어받음).
 *
 * 2026-12-22: 메일을 받을 수 없는 내부 주소(@luby.im 등 발송 제외 도메인)의 **데모가 아닌** 광고주 계정도 대신 전달한다.
 * 운영자가 내부 계정 명의로 캠페인을 대신 등록해 운영하는데(관리형 캠페인), 예전에는 내부 도메인을 통째로 건너뛰어
 * 그 캠페인의 응모·콘텐츠 제출 알림이 아무에게도 닿지 않았다. 테스트 계정은 profiles.is_demo 로 걸러진다(도메인이 아니라).
 *
 * 의존성은 주입한다 — 이 파일은 server-only 를 import 하지 않아 스크립트 하네스로 검증할 수 있다.
 */

/** 광고주가 직접 처리해야 하는 알림만 대신 전달한다(마케팅·다이제스트·안내는 제외). */
export const RELAY_TYPES = new Set([
  "new_application",
  "nudge_select_applicants",
  "submission_received",
  "submission_resubmitted",
  "nudge_review_submission",
  "new_message",
  "invitation_accepted",
  "campaign_closed",
]);

export const RELAY_TYPE = "relay_unreachable_advertiser";
const DEDUPE_HOURS = 12;

export type RelayInput = {
  userId: string;
  role: string | null;
  email: string;
  name: string | null;
  type: string | null;
  title: string;
  body: string | null;
  link: string | null;
  /** email_suppressions 에 있는 주소(하드 바운스·스팸 신고) */
  suppressed: boolean;
  /** profiles.is_demo — 데모 광고주는 대신 전달하지 않는다 */
  demo?: boolean;
  /** 메일을 보내지 않는 주소(발송 제외 도메인 — NOTIFY_SKIP_DOMAINS). 로그인 여부와 무관하게 메일이 닿지 않는다 */
  noMailbox?: boolean;
};

export type RelayDeps = {
  /** null = 한 번도 로그인 안 함, string = 마지막 로그인, undefined = 확인 실패(전달하지 않음) */
  lastSignInAt: (userId: string) => Promise<string | null | undefined>;
  operatorIds: () => Promise<string[]>;
  recentRelayExists: (link: string | null, body: string, sinceIso: string) => Promise<boolean>;
  insertNotifications: (
    rows: { user_id: string; type: string; title: string; body: string; link: string | null }[],
  ) => Promise<{ error?: string }>;
  now?: () => Date;
};

export type RelayResult = { relayed: number; reason?: string; skipped?: string };

export const REASON_SUPPRESSED = "광고주 이메일이 반송돼(없는 주소) 메일이 닿지 않아요";
export const REASON_NEVER_SIGNED_IN = "광고주가 한 번도 로그인하지 않은 계정이에요";
export const REASON_NO_MAILBOX = "광고주 계정이 메일을 받지 못하는 내부 주소예요";

export function relayContent(input: RelayInput, reason: string): { title: string; body: string } {
  const who = (input.name ?? "").trim() || "광고주";
  const title = `[대신 확인] ${who} — ${input.title}`.slice(0, 120);
  const original = (input.body ?? "").trim();
  // 내부 주소 계정은 연락할 광고주가 따로 없다(운영자가 대신 운영하는 캠페인) — 캠페인 상세에서 처리하도록 안내한다
  const next = reason === REASON_NO_MAILBOX ? "캠페인 상세에서 운영자가 대신 처리해 주세요." : "운영자가 대신 처리하거나 광고주에게 연락해 주세요.";
  const body = `${original ? `${original} · ` : ""}${reason}. ${next}`.slice(0, 300);
  return { title, body };
}

export async function relayForUnreachableAdvertiser(input: RelayInput, deps: RelayDeps): Promise<RelayResult> {
  if (input.role !== "advertiser") return { relayed: 0, skipped: "not advertiser" };
  if (!input.type || !RELAY_TYPES.has(input.type)) return { relayed: 0, skipped: "type not relayed" };
  if (input.demo) return { relayed: 0, skipped: "demo account" };

  let reason: string | null = null;
  if (input.suppressed) {
    reason = REASON_SUPPRESSED;
  } else if (input.noMailbox) {
    reason = REASON_NO_MAILBOX;
  } else {
    const last = await deps.lastSignInAt(input.userId);
    if (last === undefined) return { relayed: 0, skipped: "sign-in unknown" };
    if (last === null) reason = REASON_NEVER_SIGNED_IN;
  }
  if (!reason) return { relayed: 0, skipped: "reachable" };

  const { title, body } = relayContent(input, reason);
  const now = deps.now ? deps.now() : new Date();
  const since = new Date(now.getTime() - DEDUPE_HOURS * 3600_000).toISOString();
  if (await deps.recentRelayExists(input.link, body, since)) return { relayed: 0, reason, skipped: "duplicate" };

  const ops = (await deps.operatorIds()).filter((id) => id !== input.userId);
  if (ops.length === 0) return { relayed: 0, reason, skipped: "no operators" };

  const { error } = await deps.insertNotifications(
    ops.map((id) => ({ user_id: id, type: RELAY_TYPE, title, body, link: input.link })),
  );
  if (error) return { relayed: 0, reason, skipped: `insert failed: ${error}` };
  return { relayed: ops.length, reason };
}

/** service_role 클라이언트로 만든 실제 의존성. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function adminRelayDeps(admin: any): RelayDeps {
  return {
    lastSignInAt: async (userId) => {
      const { data, error } = await admin.auth.admin.getUserById(userId);
      if (error || !data?.user) return undefined;
      return data.user.last_sign_in_at ?? null;
    },
    operatorIds: async () => {
      const { data } = await admin
        .from("profiles")
        .select("id")
        .eq("role", "operator")
        .eq("approved", true)
        .eq("is_demo", false);
      return ((data ?? []) as { id: string }[]).map((r) => r.id);
    },
    recentRelayExists: async (link, body, sinceIso) => {
      let q = admin.from("notifications").select("id").eq("type", RELAY_TYPE).eq("body", body).gte("created_at", sinceIso).limit(1);
      q = link ? q.eq("link", link) : q.is("link", null);
      const { data } = await q;
      return (data ?? []).length > 0;
    },
    insertNotifications: async (rows) => {
      const { error } = await admin.from("notifications").insert(rows);
      return error ? { error: error.message } : {};
    },
  };
}
