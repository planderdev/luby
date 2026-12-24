/**
 * 결과 보고서 성과 집계 — 보고서 화면의 차트·표가 쓰는 계산을 한곳에 둔다(의존성 없음).
 *
 * 원칙: 값이 없는 칸(null)은 0 이 아니라 '미측정'이다.
 *  - 합계는 값이 있는 행만 더하고, 몇 건 기준인지(measured / of) 함께 낸다.
 *  - 한 건도 값이 없으면 total 은 null — 화면은 0 대신 '미측정'으로 적는다.
 */
export type StatRow = {
  id: string;
  seq: number;
  channel: string;
  creator_name: string | null;
  creator_url: string | null;
  post_url: string;
  posted_at: string | null;
  followers: number | null;
  impressions?: number | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  saves?: number | null;
  shares?: number | null;
};

/** 게시물 한 건에 붙는 수치 */
export type MetricKey = "followers" | "impressions" | "views" | "likes" | "comments" | "saves" | "shares";
/** 반응 = 좋아요 + 댓글 + 저장 + 공유 */
export const ENGAGEMENT_KEYS = ["likes", "comments", "saves", "shares"] as const;
export const POST_METRIC_KEYS: MetricKey[] = ["followers", "impressions", "views", "likes", "comments", "saves", "shares"];

export type Measured = {
  /** 합계. 값이 든 행이 없으면 null(미측정) */
  total: number | null;
  /** 값이 든 행 수 */
  measured: number;
  /** 전체 행 수 */
  of: number;
};

const val = (r: StatRow, k: MetricKey): number | null => {
  const v = r[k];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

/** 같은 크리에이터를 한 명으로 세는 키 — 계정 주소 → 이름 → 행 id */
export function creatorKey(r: Pick<StatRow, "id" | "creator_name" | "creator_url">): string {
  return (r.creator_url ?? "").trim() || (r.creator_name ?? "").trim() || r.id;
}

/** 한 행의 반응 합. 네 칸이 모두 비었으면 null */
export function engagementOf(r: StatRow): number | null {
  let sum = 0;
  let any = false;
  for (const k of ENGAGEMENT_KEYS) {
    const v = val(r, k);
    if (v != null) {
      sum += v;
      any = true;
    }
  }
  return any ? sum : null;
}

function sumOf(rows: StatRow[], pick: (r: StatRow) => number | null): Measured {
  let total = 0;
  let measured = 0;
  for (const r of rows) {
    const v = pick(r);
    if (v != null) {
      total += v;
      measured += 1;
    }
  }
  return { total: measured ? total : null, measured, of: rows.length };
}

/** 팔로워 도달 — 같은 크리에이터가 여러 건 올려도 팔로워는 한 번만(가장 큰 값) 더한다 */
export function followerReach(rows: StatRow[]): Measured & { creators: number; creatorsMeasured: number } {
  const best = new Map<string, number | null>();
  let measured = 0;
  for (const r of rows) {
    const k = creatorKey(r);
    const v = val(r, "followers");
    if (v != null) measured += 1;
    const cur = best.get(k);
    if (cur === undefined) best.set(k, v);
    else if (v != null && (cur == null || v > cur)) best.set(k, v);
  }
  let total = 0;
  let creatorsMeasured = 0;
  for (const v of best.values()) {
    if (v != null) {
      total += v;
      creatorsMeasured += 1;
    }
  }
  return { total: creatorsMeasured ? total : null, measured, of: rows.length, creators: best.size, creatorsMeasured };
}

export type MetricSummary = Record<Exclude<MetricKey, "followers"> | "engagement", Measured> & {
  followers: ReturnType<typeof followerReach>;
};

export function summarizeMetrics(rows: StatRow[]): MetricSummary {
  return {
    followers: followerReach(rows),
    impressions: sumOf(rows, (r) => val(r, "impressions")),
    views: sumOf(rows, (r) => val(r, "views")),
    likes: sumOf(rows, (r) => val(r, "likes")),
    comments: sumOf(rows, (r) => val(r, "comments")),
    saves: sumOf(rows, (r) => val(r, "saves")),
    shares: sumOf(rows, (r) => val(r, "shares")),
    engagement: sumOf(rows, engagementOf),
  };
}

/** 팔로워 대비 반응률 — 팔로워와 반응이 둘 다 적힌 게시물만으로 계산 */
export function engagementRate(rows: StatRow[]): { rate: number; posts: number } | null {
  let eng = 0;
  let fol = 0;
  let n = 0;
  for (const r of rows) {
    const e = engagementOf(r);
    const f = val(r, "followers");
    if (e != null && f != null && f > 0) {
      eng += e;
      fol += f;
      n += 1;
    }
  }
  return n > 0 && fol > 0 ? { rate: eng / fol, posts: n } : null;
}

export type ChannelStat = {
  channel: string;
  posts: number;
  creators: number;
  followers: number | null;
  engagement: number | null;
  views: number | null;
  impressions: number | null;
};

/** 채널별 집계 — 게시 수가 많은 순(같으면 이름순). 이 순서를 모든 차트가 그대로 쓴다 */
export function channelBreakdown(rows: StatRow[]): ChannelStat[] {
  const groups = new Map<string, StatRow[]>();
  for (const r of rows) {
    const k = r.channel || "other";
    const g = groups.get(k);
    if (g) g.push(r);
    else groups.set(k, [r]);
  }
  return [...groups.entries()]
    .map(([channel, g]) => {
      const f = followerReach(g);
      return {
        channel,
        posts: g.length,
        creators: f.creators,
        followers: f.total,
        engagement: sumOf(g, engagementOf).total,
        views: sumOf(g, (r) => val(r, "views")).total,
        impressions: sumOf(g, (r) => val(r, "impressions")).total,
      };
    })
    .sort((a, b) => b.posts - a.posts || a.channel.localeCompare(b.channel));
}

export type MonthBucket = {
  /** YYYY-MM */
  month: string;
  posts: number;
  /** 그 달 게시물 가운데 반응이 적힌 것의 합. 하나도 없으면 null */
  engagement: number | null;
  views: number | null;
  followers: number | null;
};

export type MonthlyBreakdown = {
  months: string[];
  total: MonthBucket[];
  /** 채널별 — 채널이 5개 이상이면 상위 3개 + 나머지('__rest') */
  channels: { channel: string; buckets: MonthBucket[] }[];
  /** 게시일이 없어 월별 집계에서 빠진 행 수 */
  undated: number;
  /** 오래된 달을 잘라냈는지(최근 12개월만) */
  clipped: boolean;
};

export const REST_CHANNEL = "__rest";
const MONTH_RE = /^(\d{4})-(\d{2})/;
const MAX_MONTHS = 12;

function monthOf(r: StatRow): string | null {
  const m = r.posted_at ? MONTH_RE.exec(r.posted_at) : null;
  if (!m) return null;
  const mm = Number(m[2]);
  return mm >= 1 && mm <= 12 ? `${m[1]}-${m[2]}` : null;
}

function nextMonth(ym: string): string {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

function bucketsFor(rows: StatRow[], months: string[]): MonthBucket[] {
  return months.map((month) => {
    const g = rows.filter((r) => monthOf(r) === month);
    return {
      month,
      posts: g.length,
      engagement: sumOf(g, engagementOf).total,
      views: sumOf(g, (r) => val(r, "views")).total,
      followers: followerReach(g).total, // 같은 달에 두 건 올린 크리에이터는 한 번만
    };
  });
}

/** 값이 있는 달(정렬됨) → 화면에 놓을 달. 사이에 빈 달을 채우되 12개월을 넘으면 채우지 않고, 값이 있는 달만 13개 이상이면 최근 12개만 */
function monthAxis(present: string[]): { months: string[]; clipped: boolean } {
  let months = present;
  let clipped = false;
  if (present.length > 0) {
    const filled: string[] = [];
    for (let m = present[0]; m <= present[present.length - 1] && filled.length <= MAX_MONTHS; m = nextMonth(m)) filled.push(m);
    if (filled.length <= MAX_MONTHS) months = filled;
    else if (present.length > MAX_MONTHS) {
      months = present.slice(-MAX_MONTHS);
      clipped = true;
    }
  }
  return { months, clipped };
}

/** 게시일 기준 월별 집계. 사이에 빈 달은 0건으로 채운다(12개월 이내일 때) */
export function monthlyBreakdown(rows: StatRow[]): MonthlyBreakdown {
  const dated = rows.filter((r) => monthOf(r));
  const { months, clipped } = monthAxis([...new Set(dated.map((r) => monthOf(r)!))].sort());
  const inRange = dated.filter((r) => months.includes(monthOf(r)!));
  const order = channelBreakdown(inRange).map((c) => c.channel);
  const keep = order.length > 4 ? order.slice(0, 3) : order;
  const channels = keep.map((channel) => ({ channel, buckets: bucketsFor(inRange.filter((r) => (r.channel || "other") === channel), months) }));
  if (keep.length < order.length) {
    channels.push({ channel: REST_CHANNEL, buckets: bucketsFor(inRange.filter((r) => !keep.includes(r.channel || "other")), months) });
  }
  return { months, total: bucketsFor(inRange, months), channels, undated: rows.length - dated.length, clipped };
}

// ───────────────────────── 월별 성과 표 (채널별)

/** 월별 운영 지표 한 줄 — 게시물이 아니라 '그 달·그 채널'에 붙는 값. channel '' = 채널을 나누지 않은 값 */
export type MonthEntry = {
  /** YYYY-MM 또는 YYYY-MM-DD */
  month: string;
  channel: string;
  ad_spend: number | null;
  visits: number | null;
  store_clicks: number | null;
  bookings: number | null;
};

/** 사람이 적어 넣는 운영 지표 */
export type ManualKey = "ad_spend" | "visits" | "store_clicks" | "bookings";
export const MANUAL_KEYS: readonly ManualKey[] = ["ad_spend", "visits", "store_clicks", "bookings"];
/** 게시물에서 계산하는 줄 */
export type LedgerPostKey = "posts" | "impressions" | "views" | "likes" | "comments" | "saves" | "shares" | "engagement";
export type LedgerKey = ManualKey | LedgerPostKey;

/** 숫자 = 값(0 포함) · null = 미측정 · "na" = 해당 없음(그 달 게시가 없음 / 그 채널 몫으로 나누지 않은 값) */
export type LedgerCell = number | null | "na";
export type LedgerLine = { months: LedgerCell[]; total: LedgerCell };
export type LedgerBlock = {
  /** 채널 키 · '__all'(전체) · '__rest'(그 밖의 채널) */
  channel: string;
  /** 표시 범위 안의 게시 수 */
  posts: number;
  lines: Record<LedgerKey, LedgerLine>;
};
export type MonthlyLedger = {
  months: string[];
  /** 채널이 둘 이상이면 [전체, 채널…], 아니면 [전체] 하나 */
  blocks: LedgerBlock[];
  /** 블록이 하나뿐이고 채널이 하나일 때 그 채널 — 제목에 쓴다 */
  soleChannel: string | null;
  undated: number;
  clipped: boolean;
  /** 표시 범위 안에 월별 운영 지표가 한 줄이라도 있는지 */
  hasEntries: boolean;
  /** 채널을 나누지 않은 줄이 있는지 */
  hasCommon: boolean;
};

export const ALL_CHANNEL = "__all";

const entryMonth = (e: MonthEntry): string | null => {
  const m = typeof e.month === "string" ? MONTH_RE.exec(e.month) : null;
  if (!m) return null;
  const mm = Number(m[2]);
  return mm >= 1 && mm <= 12 ? `${m[1]}-${m[2]}` : null;
};
const manualVal = (e: MonthEntry, k: ManualKey): number | null => {
  const v = e[k];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

/** 월별 운영 지표의 보고서 전체 합. 한 줄도 값이 없으면 null(미측정) */
export function manualTotals(entries: MonthEntry[]): Record<ManualKey, number | null> {
  const out = { ad_spend: null, visits: null, store_clicks: null, bookings: null } as Record<ManualKey, number | null>;
  for (const e of entries) {
    if (!entryMonth(e)) continue;
    for (const k of MANUAL_KEYS) {
      const v = manualVal(e, k);
      if (v != null) out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}

const POST_LINES: readonly (readonly [Exclude<LedgerPostKey, "posts">, (r: StatRow) => number | null])[] = [
  ["impressions", (r) => val(r, "impressions")],
  ["views", (r) => val(r, "views")],
  ["likes", (r) => val(r, "likes")],
  ["comments", (r) => val(r, "comments")],
  ["saves", (r) => val(r, "saves")],
  ["shares", (r) => val(r, "shares")],
  ["engagement", engagementOf],
];

/** 운영 지표 한 줄의 합계 — 값이 하나라도 있으면 그 합, 값은 없고 미측정인 달이 있으면 미측정, 전부 해당 없음이면 해당 없음 */
function lineTotal(cells: LedgerCell[]): LedgerCell {
  let sum = 0;
  let any = false;
  let unknown = false;
  for (const c of cells) {
    if (typeof c === "number") {
      sum += c;
      any = true;
    } else if (c === null) unknown = true;
  }
  return any ? sum : unknown || cells.length === 0 ? null : "na";
}

function ledgerBlock(channel: string, rows: StatRow[], months: string[], manual: (month: string, key: ManualKey) => LedgerCell): LedgerBlock {
  const byMonth = months.map((m) => rows.filter((r) => monthOf(r) === m));
  const lines = {} as Record<LedgerKey, LedgerLine>;
  lines.posts = { months: byMonth.map((g) => g.length), total: rows.length };
  for (const [key, pick] of POST_LINES) {
    lines[key] = {
      // 그 달에 게시가 없으면 잴 것이 없다(해당 없음). 게시는 있는데 수치가 없으면 미측정
      months: byMonth.map((g) => (g.length === 0 ? "na" : sumOf(g, pick).total)),
      total: rows.length === 0 ? "na" : sumOf(rows, pick).total,
    };
  }
  for (const key of MANUAL_KEYS) {
    const cells = months.map((m) => manual(m, key));
    lines[key] = { months: cells, total: lineTotal(cells) };
  }
  return { channel, posts: rows.length, lines };
}

/**
 * 채널별 월별 성과 표 — 게시물 수치(게시일 기준)와 월별 운영 지표(광고비·방문·매장 클릭·예약)를 한 표로.
 *
 *  - 달: 게시일이 있는 달과 운영 지표가 적힌 달을 합친다(월별 추이와 같은 12개월 규칙)
 *  - 채널: 게시 수가 많은 순, 운영 지표만 있는 채널은 그 뒤. 5개 이상이면 3개 + '그 밖의 채널'(운영 지표가 적힌 채널을 먼저 남긴다)
 *  - 전체 블록의 운영 지표 = 채널별 값 + 채널을 나누지 않은 값
 *  - 채널 블록에서, 그 달 값을 채널로 나누지 않고만 적었으면 '해당 없음'(전체에서 본다)
 *  - reportLevel: 보고서 전체에 값 하나만 적은 경우(월별 입력이 없는 지표) — 전체 블록의 합계 칸에만 싣는다
 */
export function monthlyLedger(
  rows: StatRow[],
  entries: MonthEntry[],
  reportLevel: Partial<Record<ManualKey, number | null | undefined>> = {},
): MonthlyLedger {
  const dated = rows.filter((r) => monthOf(r));
  const valid = entries.filter((e) => entryMonth(e) && MANUAL_KEYS.some((k) => manualVal(e, k) != null));
  const { months, clipped } = monthAxis([...new Set([...dated.map((r) => monthOf(r)!), ...valid.map((e) => entryMonth(e)!)])].sort());
  const inRange = dated.filter((r) => months.includes(monthOf(r)!));
  const entriesIn = valid.filter((e) => months.includes(entryMonth(e)!));
  const chOf = (r: StatRow) => r.channel || "other";

  // (달, 채널, 지표) → 합. 같은 달·채널이 두 줄이어도 더한다
  const cell = new Map<string, number>();
  for (const e of entriesIn) {
    for (const k of MANUAL_KEYS) {
      const v = manualVal(e, k);
      if (v == null) continue;
      const id = `${entryMonth(e)}|${e.channel ?? ""}|${k}`;
      cell.set(id, (cell.get(id) ?? 0) + v);
    }
  }
  const at = (m: string, ch: string, k: ManualKey) => cell.get(`${m}|${ch}|${k}`) ?? null;
  const sumAt = (m: string, chs: string[], k: ManualKey): number | null => {
    let sum = 0;
    let any = false;
    for (const ch of chs) {
      const v = at(m, ch, k);
      if (v != null) {
        sum += v;
        any = true;
      }
    }
    return any ? sum : null;
  };

  const entryChannels = [...new Set(entriesIn.map((e) => e.channel ?? "").filter(Boolean))];
  const order = channelBreakdown(inRange).map((c) => c.channel);
  for (const ch of entryChannels.sort()) if (!order.includes(ch)) order.push(ch);
  let keep = order;
  if (order.length > 4) {
    const withEntries = order.filter((ch) => entryChannels.includes(ch)).slice(0, 3);
    const picked = [...withEntries, ...order.filter((ch) => !withEntries.includes(ch))].slice(0, 3);
    keep = order.filter((ch) => picked.includes(ch));
  }
  const rest = order.filter((ch) => !keep.includes(ch));
  const everyChannel = ["", ...order];

  const all = ledgerBlock(ALL_CHANNEL, inRange, months, (m, k) => sumAt(m, everyChannel, k));
  // 월별 입력이 하나도 없는 지표는 보고서 전체 값(있다면)을 합계에만 싣는다
  const entered = manualTotals(valid);
  for (const k of MANUAL_KEYS) {
    const v = reportLevel[k];
    if (entered[k] == null && typeof v === "number" && Number.isFinite(v)) all.lines[k] = { months: months.map(() => "na"), total: v };
  }

  const blocks: LedgerBlock[] = [all];
  if (order.length >= 2) {
    const forChannels = (chs: string[]) => (m: string, k: ManualKey): LedgerCell => sumAt(m, chs, k) ?? (at(m, "", k) != null ? "na" : null);
    for (const ch of keep) blocks.push(ledgerBlock(ch, inRange.filter((r) => chOf(r) === ch), months, forChannels([ch])));
    if (rest.length > 0) blocks.push(ledgerBlock(REST_CHANNEL, inRange.filter((r) => rest.includes(chOf(r))), months, forChannels(rest)));
  }

  return {
    months,
    blocks,
    soleChannel: order.length === 1 ? order[0] : null,
    undated: rows.length - dated.length,
    clipped,
    hasEntries: entriesIn.length > 0,
    hasCommon: entriesIn.some((e) => !(e.channel ?? "")),
  };
}

/** 반응이 많은 순으로 n건 (반응이 적힌 게시물만) */
export function topPosts<T extends StatRow>(rows: T[], n: number): { row: T; engagement: number }[] {
  return rows
    .map((row) => ({ row, engagement: engagementOf(row) }))
    .filter((x): x is { row: T; engagement: number } => x.engagement != null)
    .sort((a, b) => b.engagement - a.engagement || a.row.seq - b.row.seq)
    .slice(0, n);
}

export type CostEfficiency = {
  perPost: number | null;
  perEngagement: number | null;
  /** 노출 1,000회당 */
  perMille: number | null;
  perView: number | null;
};

/** 광고비 효율 — 분모가 미측정이거나 0 이면 null */
export function costEfficiency(adSpend: number | null | undefined, m: { posts: number; engagement: number | null; impressions: number | null; views: number | null }): CostEfficiency | null {
  if (adSpend == null || !Number.isFinite(adSpend) || adSpend < 0) return null;
  const div = (den: number | null, mul = 1) => (den != null && den > 0 ? (adSpend / den) * mul : null);
  return { perPost: div(m.posts), perEngagement: div(m.engagement), perMille: div(m.impressions, 1000), perView: div(m.views) };
}
