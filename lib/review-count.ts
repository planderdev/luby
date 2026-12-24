/**
 * 수치 표기를 정수로 — 1,234 · 1.2만 · 3.5K · 1M · 2万 · '350명'. 못 읽으면 null.
 * 엑셀 파서(review-report-import)와 보고서 행 직접 입력(review-report-row)이 같이 쓴다.
 * xlsx 를 끌어오지 않도록 따로 둔다 — 편집 화면(클라이언트)에서도 불러온다.
 */
export function toCount(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? Math.round(v) : null;
  const s = String(v).replace(/[,\s]/g, "").toLowerCase();
  const m = s.match(/^([\d.]+)\s*(만|万|w|천|k|m|억)?(명|개|회|건|팔로워)?$/);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const mul: Record<string, number> = { 만: 1e4, 万: 1e4, w: 1e4, 천: 1e3, k: 1e3, m: 1e6, 억: 1e8 };
  return Math.round(n * (m[2] ? mul[m[2]] : 1));
}
