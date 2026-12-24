import { CHANNEL_LABEL, normalizeChannelText } from "./review-channels";
import { toCount } from "./review-count";

/**
 * 결과 보고서의 월별 운영 지표 — 게시물이 아니라 '그 달·그 채널'에 붙는 값(광고비·체험단 방문·매장 클릭·예약)의 입력 규칙.
 * 편집 화면의 폼과 서버 액션이 같은 검사를 쓴다.
 *
 *  - 폼 값은 전부 문자열. 빈칸은 null = 보고서의 '미측정' (0 과 다르다)
 *  - 채널 "" = 채널을 나누지 않은 값. 보고서의 '전체' 합계에 더해진다
 *  - 네 값이 모두 빈 줄은 저장하지 않는다(그럴 때는 줄을 지운다)
 */
export type ReportMonthInput = {
  /** YYYY-MM */
  month: string;
  /** 채널 키. "" = 채널 구분 없음 */
  channel: string;
  ad_spend: string;
  visits: string;
  store_clicks: string;
  bookings: string;
};

export type ReportMonthValue = {
  /** 그 달의 1일 — YYYY-MM-01 */
  month: string;
  channel: string;
  ad_spend: number | null;
  visits: number | null;
  store_clicks: number | null;
  bookings: number | null;
};

export type MonthMetricKey = "ad_spend" | "visits" | "store_clicks" | "bookings";
/** 폼에 놓는 순서 · 이름 · 단위 */
export const MONTH_METRICS: readonly (readonly [MonthMetricKey, string, string])[] = [
  ["ad_spend", "광고비", "원"],
  ["visits", "체험단 방문", "회"],
  ["store_clicks", "매장 클릭", "회"],
  ["bookings", "예약", "건"],
];

export const MAX_AD_SPEND = 100_000_000_000;
export const MAX_MONTH_COUNT = 2_000_000_000;
/** 보고서 하나에 둘 수 있는 줄 수 */
export const MAX_MONTH_ENTRIES = 240;

const MONTH = /^(\d{4})-(\d{2})(?:-\d{2})?$/;

/** 'YYYY-MM' 또는 'YYYY-MM-DD' → 'YYYY-MM'. 아니면 null */
export function monthKey(s: string | null | undefined): string | null {
  const m = MONTH.exec((s ?? "").trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  return y >= 2000 && y <= 2100 && mo >= 1 && mo <= 12 ? `${m[1]}-${m[2]}` : null;
}

export function emptyMonthInput(month = ""): ReportMonthInput {
  return { month, channel: "", ad_spend: "", visits: "", store_clicks: "", bookings: "" };
}

const numText = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("ko-KR"));

/** 저장된 줄 → 폼 값 */
export function monthToInput(v: ReportMonthValue): ReportMonthInput {
  return {
    month: monthKey(v.month) ?? "",
    channel: v.channel ?? "",
    ad_spend: numText(v.ad_spend),
    visits: numText(v.visits),
    store_clicks: numText(v.store_clicks),
    bookings: numText(v.bookings),
  };
}

/** 받침 유무로 '은/는' — 오류 문구용 */
const topic = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0 ? "은" : "는";
};

export type CleanMonthResult =
  | { ok: true; value: ReportMonthValue }
  | { ok: false; error: string; field: keyof ReportMonthInput | null };

export function cleanMonthInput(raw: ReportMonthInput): CleanMonthResult {
  const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

  const ym = monthKey(str(raw?.month));
  if (!ym) return { ok: false, field: "month", error: "어느 달의 값인지 골라주세요." };

  const chRaw = str(raw?.channel).trim();
  let channel = "";
  if (chRaw) {
    if (Object.prototype.hasOwnProperty.call(CHANNEL_LABEL, chRaw)) channel = chRaw;
    else channel = normalizeChannelText(chRaw) ?? chRaw.slice(0, 40).toLowerCase();
  }

  const counts = {} as Record<MonthMetricKey, number | null>;
  for (const [key, label] of MONTH_METRICS) {
    // 금액은 '원'을 붙여 적기도 한다 — 떼고 읽는다(150만원 → 1,500,000)
    const text = str(raw?.[key]).trim().replace(/\s*원$/, "");
    if (!text) { counts[key] = null; continue; }
    const n = toCount(text);
    if (n == null) return { ok: false, field: key, error: `${label}${topic(label)} 숫자로 입력해주세요 (예: ${key === "ad_spend" ? "1,500,000 · 150만" : "12"}). 확인하지 못했으면 비워 두세요.` };
    if (n > (key === "ad_spend" ? MAX_AD_SPEND : MAX_MONTH_COUNT)) return { ok: false, field: key, error: `${label} 값이 너무 큽니다.` };
    counts[key] = n;
  }
  if (MONTH_METRICS.every(([key]) => counts[key] == null)) {
    return { ok: false, field: null, error: "값을 하나 이상 입력해주세요. 모두 비우려면 이 줄을 삭제하면 됩니다." };
  }

  return { ok: true, value: { month: `${ym}-01`, channel, ...counts } };
}
