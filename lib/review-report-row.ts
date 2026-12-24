import { CHANNEL_LABEL, detectChannel, normalizeChannelText } from "./review-channels";
import { countryLabel, normalizeCountry } from "./review-countries";
import { toCount } from "./review-count";

/**
 * 결과 보고서의 한 행(게시물)을 편집 화면에서 직접 고치거나 추가할 때의 입력 규칙.
 * 엑셀을 다시 올리지 않고 수치만 갱신하는 길 — 화면 폼과 서버 액션이 같은 검사를 쓴다.
 *
 *  - 폼 값은 전부 문자열. 수치 빈칸은 null = 보고서의 '미측정' (0 과 다르다)
 *  - 수치는 1,234 · 1.2만 · 3.5K 표기를 받는다(엑셀 파서와 같은 toCount)
 *  - 채널을 비우면 링크 호스트로 판별한다
 */
export type ReportRowInput = {
  post_url: string;
  /** 채널 키. "" = 링크로 자동 인식 */
  channel: string;
  creator_name: string;
  creator_url: string;
  country: string;
  posted_at: string;
  followers: string;
  impressions: string;
  views: string;
  likes: string;
  comments: string;
  saves: string;
  shares: string;
  note: string;
};

export type ReportRowValue = {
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

export type RowMetricKey = "followers" | "impressions" | "views" | "likes" | "comments" | "saves" | "shares";
/** 폼에 놓는 순서 — 계정 규모 → 노출·조회 → 반응 */
export const ROW_METRICS: readonly (readonly [RowMetricKey, string])[] = [
  ["followers", "팔로워"],
  ["impressions", "노출"],
  ["views", "조회"],
  ["likes", "좋아요"],
  ["comments", "댓글"],
  ["saves", "저장"],
  ["shares", "공유"],
];

export const MAX_COUNT = 2_000_000_000;
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function emptyRowInput(): ReportRowInput {
  return { post_url: "", channel: "", creator_name: "", creator_url: "", country: "", posted_at: "", followers: "", impressions: "", views: "", likes: "", comments: "", saves: "", shares: "", note: "" };
}

const numText = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("ko-KR"));

/** 저장된 행 → 폼 값. '기타'로 저장된 채널은 비워 둔다(저장할 때 링크로 다시 판별) */
export function rowToInput(r: ReportRowValue): ReportRowInput {
  return {
    post_url: r.post_url,
    channel: !r.channel || r.channel === "other" ? "" : r.channel,
    creator_name: r.creator_name ?? "",
    creator_url: r.creator_url ?? "",
    country: countryLabel(r.country, { flag: false }),
    posted_at: r.posted_at ?? "",
    followers: numText(r.followers),
    impressions: numText(r.impressions),
    views: numText(r.views),
    likes: numText(r.likes),
    comments: numText(r.comments),
    saves: numText(r.saves),
    shares: numText(r.shares),
    note: r.note ?? "",
  };
}

function httpUrl(raw: string): string | null {
  const s = raw.trim();
  if (!/^https?:\/\/\S+$/i.test(s)) return null;
  try {
    const u = new URL(s);
    return u.hostname.includes(".") ? s : null;
  } catch {
    return null;
  }
}

function validDate(s: string): boolean {
  const m = s.match(DATE);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 2000 || y > 2100) return false;
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d;
}

/** 받침 유무로 '은/는' — 오류 문구용 */
const topic = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0 ? "은" : "는";
};

export type CleanRowResult =
  | { ok: true; value: ReportRowValue }
  | { ok: false; error: string; field: keyof ReportRowInput };

export function cleanRowInput(raw: ReportRowInput): CleanRowResult {
  const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

  const postRaw = str(raw.post_url).trim();
  if (!postRaw) return { ok: false, field: "post_url", error: "리뷰 링크를 입력해주세요." };
  const post_url = httpUrl(postRaw);
  if (!post_url) return { ok: false, field: "post_url", error: "리뷰 링크는 https:// 로 시작하는 주소여야 합니다." };
  if (post_url.length > 2000) return { ok: false, field: "post_url", error: "리뷰 링크가 너무 깁니다(2,000자 이내)." };

  const creatorRaw = str(raw.creator_url).trim();
  let creator_url: string | null = null;
  if (creatorRaw) {
    creator_url = httpUrl(creatorRaw);
    if (!creator_url) return { ok: false, field: "creator_url", error: "계정 링크는 https:// 로 시작하는 주소여야 합니다. 아이디만 있으면 이름 칸에 적어주세요." };
    if (creator_url.length > 2000) return { ok: false, field: "creator_url", error: "계정 링크가 너무 깁니다(2,000자 이내)." };
  }

  const dateRaw = str(raw.posted_at).trim();
  if (dateRaw && !validDate(dateRaw)) return { ok: false, field: "posted_at", error: "게시일은 2026-10-21 형식의 실제 날짜로 입력해주세요." };

  const counts = {} as Record<RowMetricKey, number | null>;
  for (const [key, label] of ROW_METRICS) {
    const text = str(raw[key]).trim();
    if (!text) { counts[key] = null; continue; }
    const n = toCount(text);
    if (n == null) return { ok: false, field: key, error: `${label}${topic(label)} 숫자로 입력해주세요 (예: 1,234 · 1.2만 · 3.5K). 확인하지 못했으면 비워 두세요.` };
    if (n > MAX_COUNT) return { ok: false, field: key, error: `${label} 값이 너무 큽니다.` };
    counts[key] = n;
  }

  const chRaw = str(raw.channel).trim();
  let channel: string;
  if (!chRaw) {
    channel = detectChannel(post_url);
    if (channel === "other" && creator_url) channel = detectChannel(creator_url);
  }
  else if (Object.prototype.hasOwnProperty.call(CHANNEL_LABEL, chRaw)) channel = chRaw;
  else channel = normalizeChannelText(chRaw) ?? chRaw.slice(0, 40).toLowerCase();

  const clip = (v: unknown, max: number) => str(v).trim().slice(0, max) || null;

  return {
    ok: true,
    value: {
      channel,
      creator_name: clip(raw.creator_name, 120),
      creator_url,
      post_url,
      posted_at: dateRaw || null,
      followers: counts.followers,
      likes: counts.likes,
      comments: counts.comments,
      views: counts.views,
      impressions: counts.impressions,
      saves: counts.saves,
      shares: counts.shares,
      note: clip(raw.note, 500),
      country: normalizeCountry(str(raw.country)),
    },
  };
}
