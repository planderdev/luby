import { ClipboardCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { kstParts } from "@/lib/kst";
import { OperatorReviewRow } from "./OperatorReviewRow";

export type ReviewScope = "on_behalf" | "never_signed_in";
export type ReviewRow = {
  applicationId: string;
  influencerId: string;
  name: string;
  /** waiting: 선정됐지만 아직 제출 전 · submitted: 검수 대기 · revision: 수정 요청함(재제출 대기) · approved: 승인 완료 */
  state: "waiting" | "submitted" | "revision" | "approved";
  submissionId: string | null;
  contentUrl: string | null;
  note: string | null;
  feedback: string | null;
  submittedOn: string | null;
};

const ORDER: Record<ReviewRow["state"], number> = { submitted: 0, revision: 1, waiting: 2, approved: 3 };
const ymd = (iso: string) => {
  const d = kstParts(iso);
  return `${d.year}.${String(d.month).padStart(2, "0")}.${String(d.day).padStart(2, "0")}`;
};

/**
 * 운영자 전용 — 제출 콘텐츠 대신 검수.
 * 콘텐츠 승인·수정 요청은 캠페인 광고주만 할 수 있어서, 운영자가 대신 등록한 캠페인(광고주 계정에 아무도 로그인하지 않음)은
 * 크리에이터가 콘텐츠를 내도 검수할 사람이 없었다(2026-12-22). 그런 캠페인에서만 이 패널이 보인다 —
 * 범위는 DB 함수 operator_review_scope 가 정한다(대신 등록했거나, 광고주가 한 번도 로그인하지 않았거나).
 */
export async function OperatorReviewOnBehalf({ campaignId, pointAmount }: { campaignId: string; pointAmount: number }) {
  const supabase = await createClient();
  const { data: scope } = await supabase.rpc("operator_review_scope", { p_campaign_id: campaignId });
  if (scope !== "on_behalf" && scope !== "never_signed_in") return null;

  const { data: apps } = await supabase
    .from("applications")
    .select("id, influencer_id, status, selected_at")
    .eq("campaign_id", campaignId)
    .in("status", ["selected", "completed"])
    .order("selected_at", { ascending: true });
  if (!apps || apps.length === 0) return null;

  const [{ data: profiles }, { data: subs }] = await Promise.all([
    supabase.from("profiles").select("id, name").in("id", apps.map((a) => a.influencer_id)),
    supabase
      .from("submissions")
      .select("id, application_id, content_url, note, feedback, status, submitted_at, created_at")
      .in("application_id", apps.map((a) => a.id)),
  ]);
  const nameOf = new Map((profiles ?? []).map((p) => [p.id, p.name]));
  const subOf = new Map((subs ?? []).map((s) => [s.application_id, s]));

  const rows: ReviewRow[] = apps
    .map((a): ReviewRow => {
      const s = subOf.get(a.id);
      const state: ReviewRow["state"] = !s ? "waiting" : s.status === "approved" ? "approved" : s.status === "revision_requested" ? "revision" : "submitted";
      return {
        applicationId: a.id,
        influencerId: a.influencer_id,
        name: nameOf.get(a.influencer_id) ?? "크리에이터",
        state,
        submissionId: s?.id ?? null,
        contentUrl: s?.content_url ?? null,
        note: s?.note ?? null,
        feedback: s?.feedback ?? null,
        submittedOn: s ? ymd(s.submitted_at ?? s.created_at) : null,
      };
    })
    .sort((x, y) => ORDER[x.state] - ORDER[y.state]);

  return <ReviewOnBehalfCard campaignId={campaignId} scope={scope} pointAmount={pointAmount} rows={rows} />;
}

/** 표시만 담당 (데이터는 위에서 조회) */
export function ReviewOnBehalfCard({
  campaignId,
  scope,
  pointAmount,
  rows,
}: {
  campaignId: string;
  scope: ReviewScope;
  pointAmount: number;
  rows: ReviewRow[];
}) {
  const toReview = rows.filter((r) => r.state === "submitted").length;
  const waiting = rows.filter((r) => r.state === "waiting").length;

  return (
    <section id="operator-review" className="mt-10 scroll-mt-24 rounded-3xl glass-card p-6 lg:p-8">
      <div className="flex items-start gap-3">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${toReview > 0 ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground"}`}>
          <ClipboardCheck className="size-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight">
            운영자 대신 검수
            {toReview > 0 ? (
              <span className="ml-2 text-sm font-medium text-warning">검수 대기 {toReview}건</span>
            ) : (
              <span className="ml-2 text-sm font-medium text-muted-foreground">검수 대기 없음</span>
            )}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {scope === "on_behalf"
              ? "운영자가 대신 등록한 캠페인이라, 광고주 계정 대신 운영자가 제출 콘텐츠를 검수할 수 있어요."
              : "광고주가 한 번도 로그인하지 않은 계정이라, 운영자가 제출 콘텐츠를 대신 검수할 수 있어요."}{" "}
            승인하면 크리에이터에게 {pointAmount.toLocaleString("ko-KR")}P가 바로 지급되고 되돌릴 수 없어요.
            {waiting > 0 && <> 선정된 크리에이터 {waiting}명은 아직 콘텐츠를 내지 않았어요.</>}
          </p>
        </div>
      </div>
      <ul className="mt-5 divide-y divide-border rounded-2xl bg-background">
        {rows.map((r) => (
          <OperatorReviewRow key={r.applicationId} campaignId={campaignId} pointAmount={pointAmount} row={r} />
        ))}
      </ul>
    </section>
  );
}
