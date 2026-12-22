"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { reviewSubmissionOnBehalf } from "../../operator/actions";
import type { ReviewRow } from "./OperatorReviewOnBehalf";

const STATE_LABEL: Record<ReviewRow["state"], { label: string; tone: string }> = {
  waiting: { label: "콘텐츠 제출 대기", tone: "bg-muted text-muted-foreground" },
  submitted: { label: "검수 대기", tone: "bg-warning-soft text-warning" },
  revision: { label: "수정 요청함 · 재제출 대기", tone: "bg-muted text-muted-foreground" },
  approved: { label: "승인 완료 · 포인트 지급됨", tone: "bg-success-soft text-success" },
};

/** 운영자 대신 검수 한 줄 — 승인은 포인트가 바로 지급돼 되돌릴 수 없으므로 한 번 더 눌러 확정한다 */
export function OperatorReviewRow({ campaignId, pointAmount, row }: { campaignId: string; pointAmount: number; row: ReviewRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState(row.state);
  const [sentFeedback, setSentFeedback] = useState(row.feedback);
  const [confirming, setConfirming] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState<string | null>(null);

  const safeUrl = row.contentUrl && /^https?:\/\//i.test(row.contentUrl) ? row.contentUrl : null;
  const points = `${pointAmount.toLocaleString("ko-KR")}P`;

  function run(decision: "approve" | "revision") {
    if (!row.submissionId) return;
    const submissionId = row.submissionId;
    setError(null);
    startTransition(async () => {
      try {
        const result = await reviewSubmissionOnBehalf(campaignId, submissionId, decision, decision === "revision" ? feedback : undefined);
        if (!result.ok) {
          setError(result.error);
          return;
        }
        if (decision === "approve") {
          setState("approved");
        } else {
          setState("revision");
          setSentFeedback(feedback.trim());
          setFeedback("");
        }
        setConfirming(false);
        setFeedbackOpen(false);
        router.refresh();
      } catch {
        setError("처리 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요.");
      }
    });
  }

  const badge = STATE_LABEL[state];

  return (
    <li className="px-4 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Link href={`/dashboard/creators/${row.influencerId}`} className="min-w-0 flex-1 basis-full truncate font-medium underline-offset-4 hover:underline sm:basis-0">
          {row.name}
        </Link>
        {row.submittedOn && <span className="shrink-0 text-xs text-muted-foreground">제출 {row.submittedOn}</span>}
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.tone}`}>{badge.label}</span>
      </div>

      {row.submissionId && (
        <div className="mt-2 rounded-xl border border-border bg-muted/30 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {safeUrl ? (
              <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-w-0 items-center gap-1 underline underline-offset-2 hover:text-foreground">
                <span className="truncate">콘텐츠 보기 — {safeUrl.replace(/^https?:\/\//i, "").slice(0, 60)}</span>
                <ExternalLink className="size-3 shrink-0" />
              </a>
            ) : (
              <span className="break-all text-muted-foreground">제출 주소: {row.contentUrl ?? "없음"}</span>
            )}
          </div>
          {row.note && <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">{row.note}</p>}
          {state === "revision" && sentFeedback && (
            <p className="mt-2 rounded-lg bg-background px-3 py-2 text-xs text-muted-foreground">보낸 피드백: {sentFeedback}</p>
          )}

          {state === "submitted" && !feedbackOpen && !confirming && (
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => { setFeedbackOpen(true); setError(null); }}
                disabled={pending}
                className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
              >
                수정 요청
              </button>
              <button
                type="button"
                onClick={() => { setConfirming(true); setError(null); }}
                disabled={pending}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-foreground/90 disabled:opacity-50"
              >
                <Check className="size-3.5" /> 대신 승인
              </button>
            </div>
          )}

          {state === "submitted" && confirming && (
            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              <span className="mr-auto text-xs text-muted-foreground">
                {row.name}님에게 {points}가 바로 지급돼요. 되돌릴 수 없어요.
              </span>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={pending}
                className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => run("approve")}
                disabled={pending}
                className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-foreground/90 disabled:opacity-50"
              >
                {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />} 승인 확정 · {points} 지급
              </button>
            </div>
          )}

          {state === "submitted" && feedbackOpen && (
            <div className="mt-3">
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={2}
                maxLength={1000}
                aria-label="수정 요청 내용"
                placeholder="어떤 부분을 고쳐야 하는지 크리에이터에게 전달할 내용을 적어 주세요."
                className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-foreground"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setFeedbackOpen(false); setError(null); }}
                  disabled={pending}
                  className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={() => run("revision")}
                  disabled={pending || !feedback.trim()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {pending ? <Loader2 className="size-3.5 animate-spin" /> : null} 수정 요청 보내기
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && <div className="mt-2 rounded-xl border border-accent/30 bg-accent-soft px-3 py-2 text-xs text-accent-ink">{error}</div>}
    </li>
  );
}
