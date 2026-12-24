"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CHANNEL_LABEL } from "@/lib/review-channels";
import { ROW_METRICS, type ReportRowInput } from "@/lib/review-report-row";

const INPUT = "w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:border-accent";
const LABEL = "block text-xs font-medium text-muted-foreground";
const CHANNEL_OPTIONS = Object.entries(CHANNEL_LABEL).filter(([key]) => key !== "other");

/**
 * 결과 보고서의 한 행(게시물)을 고치거나 더하는 폼 — 편집 화면의 '등록된 리뷰 링크' 카드 안에 뜬다.
 * 값 검사는 서버 액션이 lib/review-report-row 로 하고, 틀린 칸은 errorField 로 표시만 한다.
 */
export function ReportRowForm({
  heading,
  initial,
  submitLabel,
  pending,
  error,
  errorField,
  focusMetrics = false,
  onSubmit,
  onCancel,
}: {
  heading: string;
  initial: ReportRowInput;
  submitLabel: string;
  pending: boolean;
  error: string | null;
  errorField: keyof ReportRowInput | null;
  /** 수정일 때는 첫 수치 칸에, 추가일 때는 링크 칸에 커서를 둔다 */
  focusMetrics?: boolean;
  onSubmit: (input: ReportRowInput) => void;
  onCancel: () => void;
}) {
  const uid = useId();
  const [v, setV] = useState<ReportRowInput>(initial);
  const boxRef = useRef<HTMLFormElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);
  const firstMetricRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    boxRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    (focusMetrics ? firstMetricRef : urlRef).current?.focus({ preventScroll: true });
  }, [focusMetrics]);

  const set = (key: keyof ReportRowInput) => (e: { target: { value: string } }) => setV((cur) => ({ ...cur, [key]: e.target.value }));
  // 테두리 색은 한 가지만 붙인다(두 색 클래스가 겹치면 CSS 순서에 따라 갈린다)
  const bad = (key?: keyof ReportRowInput) => (key && errorField === key ? " border-danger" : " border-border");
  // 목록에 없는 채널 이름으로 저장된 행은 그 이름을 선택지에 그대로 둔다
  const customChannel = v.channel && !Object.prototype.hasOwnProperty.call(CHANNEL_LABEL, v.channel) ? v.channel : null;

  return (
    <form
      ref={boxRef}
      onSubmit={(e) => { e.preventDefault(); onSubmit(v); }}
      className="mt-4 scroll-mt-28 rounded-2xl border border-accent/30 bg-accent-soft/20 p-4"
      aria-label={heading}
    >
      <div className="text-sm font-semibold">{heading}</div>
      <div className="mt-3 grid gap-3">
        <div>
          <label htmlFor={`${uid}-url`} className={LABEL}>리뷰 링크 <span className="text-accent-ink">*</span></label>
          <input ref={urlRef} id={`${uid}-url`} type="url" inputMode="url" value={v.post_url} onChange={set("post_url")} maxLength={2000} placeholder="https://www.xiaohongshu.com/explore/…" className={`mt-1 ${INPUT}${bad("post_url")}`} />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-ch`} className={LABEL}>채널</label>
            <select id={`${uid}-ch`} value={v.channel} onChange={set("channel")} className={`mt-1 ${INPUT}${bad()}`}>
              <option value="">링크로 자동 인식</option>
              {CHANNEL_OPTIONS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              {customChannel && <option value={customChannel}>{customChannel}</option>}
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-date`} className={LABEL}>게시일</label>
            <input id={`${uid}-date`} type="date" value={v.posted_at} onChange={set("posted_at")} className={`mt-1 ${INPUT}${bad("posted_at")}`} />
          </div>
          <div>
            <label htmlFor={`${uid}-name`} className={LABEL}>크리에이터</label>
            <input id={`${uid}-name`} value={v.creator_name} onChange={set("creator_name")} maxLength={120} placeholder="이름 · 아이디" className={`mt-1 ${INPUT}${bad()}`} />
          </div>
          <div>
            <label htmlFor={`${uid}-country`} className={LABEL}>국가</label>
            <input id={`${uid}-country`} value={v.country} onChange={set("country")} maxLength={40} placeholder="예: 중국" className={`mt-1 ${INPUT}${bad()}`} />
          </div>
        </div>
        <div>
          <label htmlFor={`${uid}-acc`} className={LABEL}>계정 링크 (선택)</label>
          <input id={`${uid}-acc`} type="url" inputMode="url" value={v.creator_url} onChange={set("creator_url")} maxLength={2000} placeholder="https://…" className={`mt-1 ${INPUT}${bad("creator_url")}`} />
        </div>
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ROW_METRICS.map(([key, label], i) => (
              <div key={key}>
                <label htmlFor={`${uid}-${key}`} className={LABEL}>{label}</label>
                <input ref={i === 0 ? firstMetricRef : undefined} id={`${uid}-${key}`} inputMode="decimal" value={v[key]} onChange={set(key)} maxLength={20} placeholder="미측정" className={`mt-1 tabular-nums ${INPUT}${bad(key)}`} />
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            확인하지 못한 수치는 0 을 넣지 말고 비워 두세요 — 보고서에 미측정으로 표시됩니다. 1,234 · 1.2만 · 3.5K 처럼 적어도 됩니다.
          </p>
        </div>
        <div>
          <label htmlFor={`${uid}-note`} className={LABEL}>비고 (선택)</label>
          <input id={`${uid}-note`} value={v.note} onChange={set("note")} maxLength={500} placeholder="예: 릴스 · 매장 계정에 리포스트" className={`mt-1 ${INPUT}${bad()}`} />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={pending} className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50">
          취소
        </button>
        <button type="submit" disabled={pending || !v.post_url.trim()} className="btn-neon rounded-full px-5 py-2 text-xs font-bold disabled:opacity-50">
          {pending ? "저장 중…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
