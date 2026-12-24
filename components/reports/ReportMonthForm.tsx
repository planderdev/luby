"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MONTH_METRICS, type ReportMonthInput } from "@/lib/review-report-month";

const INPUT = "w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:border-accent";
const LABEL = "block text-xs font-medium text-muted-foreground";

export type MonthChannelOption = { key: string; label: string };

/**
 * 결과 보고서의 월별 운영 지표 한 줄(달 · 채널 · 광고비 · 체험단 방문 · 매장 클릭 · 예약)을 적는 폼 — 편집 화면의 '월별 운영 지표' 카드 안에 뜬다.
 * 값 검사는 lib/review-report-month 가 하고(화면·서버 액션 공용), 틀린 칸은 errorField 로 표시만 한다.
 */
export function ReportMonthForm({
  heading,
  initial,
  months,
  reportChannels,
  otherChannels,
  submitLabel,
  pending,
  error,
  errorField,
  onSubmit,
  onCancel,
}: {
  heading: string;
  initial: ReportMonthInput;
  /** 고를 수 있는 달(YYYY-MM), 최근 달부터 */
  months: string[];
  /** 이 보고서에 게시물이 있는 채널 */
  reportChannels: MonthChannelOption[];
  otherChannels: MonthChannelOption[];
  submitLabel: string;
  pending: boolean;
  error: string | null;
  errorField: keyof ReportMonthInput | null;
  onSubmit: (input: ReportMonthInput) => void;
  onCancel: () => void;
}) {
  const uid = useId();
  const [v, setV] = useState<ReportMonthInput>(initial);
  const boxRef = useRef<HTMLFormElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    boxRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    firstRef.current?.focus({ preventScroll: true });
  }, []);

  const set = (key: keyof ReportMonthInput) => (e: { target: { value: string } }) => setV((cur) => ({ ...cur, [key]: e.target.value }));
  // 테두리 색은 한 가지만 붙인다(두 색 클래스가 겹치면 CSS 순서에 따라 갈린다)
  const bad = (key?: keyof ReportMonthInput) => (key && errorField === key ? " border-danger" : " border-border");
  const monthList = v.month && !months.includes(v.month) ? [v.month, ...months] : months;
  const known = [...reportChannels, ...otherChannels].some((c) => c.key === v.channel);
  const empty = MONTH_METRICS.every(([key]) => !v[key].trim());

  return (
    <form
      ref={boxRef}
      onSubmit={(e) => { e.preventDefault(); onSubmit(v); }}
      className="mt-4 scroll-mt-28 rounded-2xl border border-accent/30 bg-accent-soft/20 p-4"
      aria-label={heading}
    >
      <div className="text-sm font-semibold">{heading}</div>
      <div className="mt-3 grid gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-month`} className={LABEL}>달 <span className="text-accent-ink">*</span></label>
            <select id={`${uid}-month`} value={v.month} onChange={set("month")} className={`mt-1 ${INPUT}${bad("month")}`}>
              {!v.month && <option value="">달 선택</option>}
              {monthList.map((m) => <option key={m} value={m}>{m.slice(0, 4)}년 {Number(m.slice(5, 7))}월</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={`${uid}-ch`} className={LABEL}>채널</label>
            <select id={`${uid}-ch`} value={v.channel} onChange={set("channel")} className={`mt-1 ${INPUT}${bad()}`}>
              <option value="">채널 구분 없음</option>
              {reportChannels.length > 0 && (
                <optgroup label="이 보고서의 채널">
                  {reportChannels.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </optgroup>
              )}
              <optgroup label={reportChannels.length > 0 ? "다른 채널" : "채널"}>
                {otherChannels.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                {v.channel && !known && <option value={v.channel}>{v.channel}</option>}
              </optgroup>
            </select>
          </div>
        </div>
        <div>
          <div className="grid grid-cols-2 gap-3">
            {MONTH_METRICS.map(([key, label, unit], i) => (
              <div key={key}>
                <label htmlFor={`${uid}-${key}`} className={LABEL}>{label} <span className="font-normal">({unit})</span></label>
                <input ref={i === 0 ? firstRef : undefined} id={`${uid}-${key}`} inputMode="decimal" value={v[key]} onChange={set(key)} maxLength={20} placeholder="미측정" className={`mt-1 tabular-nums ${INPUT}${bad(key)}`} />
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            확인하지 못한 값은 0 을 넣지 말고 비워 두세요 — 보고서에 미측정으로 표시됩니다. 채널을 나누지 않은 값은 보고서의 전체 합계에 더해집니다.
          </p>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={pending} className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50">
          취소
        </button>
        <button type="submit" disabled={pending || !v.month || empty} className="btn-neon rounded-full px-5 py-2 text-xs font-bold disabled:opacity-50">
          {pending ? "저장 중…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
