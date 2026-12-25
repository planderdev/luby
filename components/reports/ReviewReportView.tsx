import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PrintButton } from "@/app/r/[token]/PrintButton";
import { channelLabel, detectChannel, hostOf } from "@/lib/review-channels";
import { countryLabel } from "@/lib/review-countries";
import {
  ALL_CHANNEL,
  REST_CHANNEL,
  channelBreakdown,
  costEfficiency,
  engagementRate,
  manualTotals,
  monthlyBreakdown,
  monthlyLedger,
  summarizeMetrics,
  topPosts,
  type LedgerCell,
  type LedgerKey,
  type MonthBucket,
} from "@/lib/review-report-stats";
import { BarList, ColumnChart, CoverageMeter, Unmeasured, type ColumnDatum } from "@/components/reports/ReportCharts";

/** get_review_report(p_token) 응답 */
export type ReviewReportData = {
  report: {
    id: string;
    title: string;
    business_name: string;
    period_start: string | null;
    period_end: string | null;
    recruit_count: number | null;
    memo: string | null;
    /** 광고비(원)·매장 클릭·예약 — 보고서 전체에 붙는 값. null 이면 미측정 */
    ad_spend?: number | null;
    store_clicks?: number | null;
    bookings?: number | null;
    created_at: string;
    updated_at: string;
  };
  author: { kind: "advertiser" | "operator" | "influencer"; name: string; advertiser_kind: "brand" | "agency" | null };
  campaign: {
    id: string;
    title: string;
    status: string;
    thumbnail_url: string | null;
    region: string | null;
    region_flag: string | null;
    category: string | null;
    category_emoji: string | null;
    is_public: boolean;
  } | null;
  rows: {
    id: string;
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
    impressions?: number | null;
    saves?: number | null;
    shares?: number | null;
    note: string | null;
    /** 2자 코드(KR·JP·CN…) 또는 원문 */
    country: string | null;
  }[];
  totals: {
    posts: number;
    creators: number;
    followers: number;
    likes: number;
    comments: number;
    views: number;
    by_channel: { channel: string; posts: number; followers: number; likes: number }[];
    /** 국가 칸이 있는 행만 — 팀(크리에이터) 수·게시 수·팔로워(크리에이터별 1회) */
    by_country?: { country: string; posts: number; creators: number; followers: number }[];
  } | null;
  /** 월별 운영 지표 — (달, 채널)마다 광고비·체험단 방문·매장 클릭·예약. month 는 YYYY-MM, channel '' 은 채널 구분 없음. null 이면 미측정 */
  months?: { month: string; channel: string; ad_spend: number | null; visits: number | null; store_clicks: number | null; bookings: number | null }[];
  /** 증빙 자료 — 플랫폼 통계 화면 캡처. month 는 YYYY-MM 또는 null, channel '' 은 채널 구분 없음. 파일은 proofBase/<id> 로 받는다 */
  proofs?: { id: string; caption: string; channel: string; month: string | null; width: number | null; height: number | null }[];
  generated_at: string;
};

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric" }) : "—";
const fmtShort = (iso: string | null) => (iso ? iso.slice(0, 10).replace(/-/g, ".") : "—");
/** 1만 미만은 그대로, 넘으면 '만' 단위 */
const fmtNum = (n: number) =>
  n >= 10000 ? `${(n / 10000).toFixed(1).replace(/\.0$/, "")}만` : n.toLocaleString("ko-KR");
const fmtFull = (n: number) => Math.round(n).toLocaleString("ko-KR");
const fmtWon = (n: number) => `${fmtFull(n)}원`;
const fmtRate = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 2 : 1).replace(/\.?0+$/, "")}%`;
const pct = (num: number, den: number) => (den > 0 ? Math.min(100, Math.round((num / den) * 100)) : 0);
/** 차트 이름표용 짧은 채널명 — '샤오홍슈 (小红书)' → '샤오홍슈' */
const shortChannel = (ch: string) => (ch === REST_CHANNEL ? "그 밖의 채널" : channelLabel(ch).replace(/\s*\(.*\)\s*$/, ""));

/** 카드 — 인쇄에서는 카드 전체를 묶지 않고(통째로 다음 쪽으로 밀리면 빈 종이가 생긴다) 차트·표의 행 같은 작은 단위만 `break-inside-avoid` 로 묶는다 */
const CARD = "rounded-3xl glass-card p-6 print:border print:border-border print:shadow-none";
/** 카드 제목 줄 — 제목만 쪽 끝에 남지 않게 */
const HEAD = "flex flex-wrap items-baseline justify-between gap-2 break-after-avoid";
const H2 = "text-xs font-semibold uppercase tracking-wider text-muted-foreground";
/**
 * 인쇄·PDF 는 다크 모드로 보고 있어도 밝은 종이 기준 색으로 찍는다.
 * (다크 토큰 그대로 인쇄하면 브라우저가 글자색을 임의로 흐리게 바꾸고, 색을 고정한 차트 트랙이 검게 나온다)
 */
const PRINT_LIGHT =
  "print:[--canvas:255_255_255] print:[--background:255_255_255] print:[--foreground:21_18_23] print:[--muted:243_240_245] print:[--muted-foreground:107_100_114] print:[--border:235_230_239] print:[--accent-soft:255_229_244] print:[--accent-ink:188_0_111] print:[--success:8_122_69] print:[--success-soft:209_250_229] print:[--glass-bg:#ffffff] print:[--glass-border:rgba(21,18,23,0.08)]";
const H3 = "text-sm font-semibold";

/** 월별 성과 표의 줄 — 집행 → 콘텐츠 성과 → 매장 순. top 은 묶음이 바뀌는 줄(위 선을 진하게) */
const LEDGER_ROWS: { key: LedgerKey; label: string; unit?: string; manual?: boolean; top?: boolean; strong?: boolean }[] = [
  { key: "ad_spend", label: "광고비", unit: "원", manual: true },
  { key: "visits", label: "체험단 방문", unit: "회", manual: true },
  { key: "posts", label: "게시", unit: "건" },
  { key: "impressions", label: "노출", top: true },
  { key: "views", label: "조회" },
  { key: "likes", label: "좋아요" },
  { key: "comments", label: "댓글" },
  { key: "saves", label: "저장" },
  { key: "shares", label: "공유" },
  { key: "engagement", label: "반응 합계", strong: true },
  { key: "store_clicks", label: "매장 클릭", manual: true, top: true },
  { key: "bookings", label: "예약", unit: "건", manual: true },
];

/**
 * 결과 보고서(리뷰 링크 엑셀로 만든 보고서) 공개 화면 — /r/<token>.
 * 캠페인 성과 리포트와 같은 레이아웃 언어(글래스 카드·KPI 4칸·표·인쇄)를 따르되, 데이터는 엑셀 행이 전부다.
 *
 * 성과 측정 표시(2026-12-24): 월별 추이·채널별 비교·성과 지표와 측정 범위·광고비 효율·반응 상위 게시물.
 * 집계는 lib/review-report-stats.ts, 차트 부품은 ReportCharts.tsx. 값이 없는 지표는 0 이 아니라 '미측정'으로 적는다.
 */
/**
 * @param proofBase 증빙 자료 이미지 주소의 앞부분(/r/<token>/proof). 없으면 증빙 자료 절을 그리지 않는다
 */
export function ReviewReportView({ data, proofBase }: { data: ReviewReportData; proofBase?: string }) {
  const { report: r, author, campaign } = data;
  const proofs = proofBase ? data.proofs ?? [] : [];
  // 예전에 '기타'로 저장된 행은 링크 호스트로 채널을 다시 읽는다 — 나중에 알아보게 된 주소(예: xhslink.cn)가 기타로 남지 않게. 저장값은 건드리지 않는다
  const rows = data.rows.map((x) => (x.channel === "other" ? { ...x, channel: detectChannel(x.post_url) } : x));
  const t = data.totals ?? { posts: 0, creators: 0, followers: 0, likes: 0, comments: 0, views: 0, by_channel: [] };
  const byCountry = t.by_country ?? [];
  const period =
    r.period_start || r.period_end
      ? `${r.period_start ? fmtDate(r.period_start) : ""}${r.period_start && r.period_end ? " ~ " : ""}${r.period_end ? fmtDate(r.period_end) : r.period_start ? "부터" : ""}`
      : null;

  // ── 집계 (값이 없는 칸은 미측정)
  const stats = summarizeMetrics(rows);
  const f = stats.followers;
  const eng = stats.engagement;
  const rate = engagementRate(rows);
  const byChannel = channelBreakdown(rows);
  const monthly = monthlyBreakdown(rows);
  const top = topPosts(rows, 8);
  // 운영 지표 — 보고서 전체에 적은 값이 있으면 그 값, 없으면 월별로 적은 값의 합
  const monthEntries = data.months ?? [];
  const manual = manualTotals(monthEntries);
  const adSpend = r.ad_spend ?? manual.ad_spend;
  const storeClicks = r.store_clicks ?? manual.store_clicks;
  const bookings = r.bookings ?? manual.bookings;
  const ledger = monthlyLedger(rows, monthEntries, { ad_spend: r.ad_spend, store_clicks: r.store_clicks, bookings: r.bookings });
  const cost = costEfficiency(adSpend, { posts: rows.length, engagement: eng.total, impressions: stats.impressions.total, views: stats.views.total });
  const channels = byChannel.map((c) => channelLabel(c.channel));

  const anyCreatorInfo = rows.some((x) => x.creator_name || x.creator_url);
  const anyFollowers = f.measured > 0;
  const anyReactions = rows.some((x) => x.likes != null || x.comments != null || x.views != null || x.saves != null || x.shares != null || x.impressions != null);
  const anyDate = rows.some((x) => x.posted_at);
  const anyNote = rows.some((x) => x.note);
  const anyCountry = rows.some((x) => x.country);

  const engParts = [
    stats.likes.total != null ? `좋아요 ${fmtNum(stats.likes.total)}` : null,
    stats.comments.total != null ? `댓글 ${fmtNum(stats.comments.total)}` : null,
    stats.saves.total != null ? `저장 ${fmtNum(stats.saves.total)}` : null,
    stats.shares.total != null ? `공유 ${fmtNum(stats.shares.total)}` : null,
  ].filter(Boolean);
  const kpis: { l: string; v: string | null; s: string }[] = [
    {
      l: "참여 크리에이터",
      v: `${t.creators}명`,
      s: r.recruit_count ? `모집 ${r.recruit_count}명 중 · ${pct(t.creators, r.recruit_count)}%` : `${channels.length}개 채널`,
    },
    { l: "리뷰 게시", v: `${t.posts}건`, s: t.creators > 0 ? `1인당 ${(t.posts / t.creators).toFixed(1).replace(/\.0$/, "")}건` : "" },
    f.total != null
      ? { l: "팔로워 도달", v: fmtNum(f.total), s: f.creatorsMeasured < f.creators ? `크리에이터 ${f.creators}명 중 ${f.creatorsMeasured}명 기준` : "참여 크리에이터 팔로워 합" }
      : { l: "팔로워 도달", v: null, s: "팔로워 수 미입력" },
    eng.total != null
      ? { l: "반응 합계", v: fmtNum(eng.total), s: `${engParts.join(" · ")}${eng.measured < eng.of ? ` · ${eng.measured}건 기준` : ""}` }
      : stats.views.total != null
        ? { l: "조회수", v: fmtNum(stats.views.total), s: "게시물 조회 합" }
        : { l: "반응 합계", v: null, s: "반응 수치 미입력" },
  ];

  // ── 성과 지표 표
  const perPost = (m: { total: number | null; measured: number }) => (m.total != null && m.measured > 0 ? `1건당 ${fmtNum(Math.round(m.total / m.measured))}` : null);
  const metricRows = [
    { l: "팔로워 도달", m: f, avg: f.total != null && f.creatorsMeasured > 0 ? `1인당 ${fmtNum(Math.round(f.total / f.creatorsMeasured))}` : null },
    { l: "노출", m: stats.impressions, avg: perPost(stats.impressions) },
    { l: "조회", m: stats.views, avg: perPost(stats.views) },
    { l: "좋아요", m: stats.likes, avg: perPost(stats.likes) },
    { l: "댓글", m: stats.comments, avg: perPost(stats.comments) },
    { l: "저장", m: stats.saves, avg: perPost(stats.saves) },
    { l: "공유", m: stats.shares, avg: perPost(stats.shares) },
  ];
  const storeNote = (v: number | null, whole: number | null | undefined, none: string) => (v == null ? none : whole != null ? "매장 통계 기준" : "월별 입력 합계");
  const storeRows = [
    // 체험단 방문은 월별 운영 지표로만 적는다 — 월별 값을 쓰는 보고서에만 줄을 세운다
    ...(monthEntries.length > 0 ? [{ l: "체험단 방문", v: manual.visits, note: manual.visits == null ? "방문 기록 없음" : "월별 입력 합계" }] : []),
    { l: "매장 클릭", v: storeClicks ?? null, note: storeNote(storeClicks ?? null, r.store_clicks, "매장 통계 없음") },
    { l: "예약", v: bookings ?? null, note: storeNote(bookings ?? null, r.bookings, "매장 통계 없음") },
  ];
  const measuredCount = metricRows.filter((x) => x.m.total != null).length + storeRows.filter((x) => x.v != null).length;
  const metricCount = metricRows.length + storeRows.length;

  // ── 월별 추이 (두 달 이상일 때만)
  const showMonthly = monthly.months.length >= 2;
  const multiYear = new Set(monthly.months.map((m) => m.slice(0, 4))).size > 1;
  const monthLabel = (ym: string) => (multiYear ? `${ym.slice(2, 4)}.${ym.slice(5, 7)}` : `${Number(ym.slice(5, 7))}월`);
  const monthLong = (ym: string) => `${ym.slice(0, 4)}년 ${Number(ym.slice(5, 7))}월`;
  const series = monthly.channels.length >= 2 ? monthly.channels.map((c) => ({ name: shortChannel(c.channel) as string | null, buckets: c.buckets })) : [{ name: null, buckets: monthly.total }];
  // 게시가 없는 달의 반응은 0, 게시가 있는데 수치가 없으면 미측정
  const engOf = (b: MonthBucket) => (b.posts === 0 ? 0 : b.engagement);
  const maxPosts = Math.max(0, ...series.flatMap((s) => s.buckets.map((b) => b.posts)));
  const maxEng = Math.max(0, ...series.flatMap((s) => s.buckets.map((b) => engOf(b) ?? 0)));
  const anyMonthlyEng = monthly.total.some((b) => b.engagement != null);
  const anyMonthlyGap = series.some((s) => s.buckets.some((b) => engOf(b) == null));
  const columns = (buckets: MonthBucket[], pick: (b: MonthBucket) => number | null, noun: string, unit: string, who: string | null): ColumnDatum[] =>
    buckets.map((b) => {
      const v = pick(b);
      const what = `${monthLong(b.month)}${who ? ` ${who}` : ""} ${noun}`;
      const shown = v == null ? "미측정" : `${fmtFull(v)}${unit}`;
      return { key: b.month, label: monthLabel(b.month), value: v, title: `${what} ${shown}`, tip: <><b className="font-semibold">{shown}</b> · {what}</> };
    });
  const chartHeight = series.length > 1 ? 84 : 120;

  // ── 월별 성과 표 (채널별) — 두 달 이상이거나, 채널이 둘 이상이거나, 월별 운영 지표를 적은 보고서
  const showLedger = ledger.months.length >= 1 && (ledger.months.length >= 2 || ledger.blocks.length >= 2 || ledger.hasEntries);
  const ledgerMultiYear = new Set(ledger.months.map((m) => m.slice(0, 4))).size > 1;
  const ledgerMonthLabel = (ym: string) => (ledgerMultiYear ? `${ym.slice(2, 4)}.${ym.slice(5, 7)}` : `${Number(ym.slice(5, 7))}월`);
  // 운영 지표 줄은 월별 값을 적었거나, 보고서 전체 값이 합계에 실리는 경우에만 세운다(아무도 적지 않은 줄을 미측정으로 늘어놓지 않는다)
  const ledgerRows = LEDGER_ROWS.filter((row) => !row.manual || ledger.hasEntries || typeof ledger.blocks[0]?.lines[row.key].total === "number");
  const ledgerTitle = (ch: string) => (ch === ALL_CHANNEL ? (ledger.soleChannel ? channelLabel(ledger.soleChannel) : "전체") : ch === REST_CHANNEL ? "그 밖의 채널" : channelLabel(ch));
  // 좁은 화면에서는 딱 떨어지는 큰 금액만 '만·억'으로 줄여 적는다(1,100,000 → 110만). 값이 달라지는 줄임은 하지 않는다
  const ledgerShort = (n: number) => (n >= 100000000 && n % 100000000 === 0 ? `${fmtFull(n / 100000000)}억` : n >= 100000 && n % 10000 === 0 ? `${fmtFull(n / 10000)}만` : null);
  const ledgerCell = (c: LedgerCell) => {
    if (c === "na") return <span className="text-muted-foreground">—</span>;
    if (c == null) return <span className="text-[11px] text-muted-foreground print:text-[9px]">미측정</span>;
    const short = ledgerShort(c);
    if (!short) return fmtFull(c);
    if (ledgerDense) return <span title={fmtFull(c)}>{short}</span>;
    return (
      <>
        <span className="sm:hidden print:hidden" title={fmtFull(c)}>{short}</span>
        <span className="hidden sm:inline print:inline">{fmtFull(c)}</span>
      </>
    );
  };
  // 채널 표끼리 칸이 어긋나지 않게 폭을 비율로 잡는다 — 지표 이름 칸 + (달 수 + 합계)칸
  const ledgerCols = ledger.months.length + 1;
  const ledgerLabelPct = ledgerCols <= 4 ? 28 : ledgerCols <= 7 ? 20 : 14;
  // 채널 표는 한 줄에 하나 — 금액 칸이 있어 반쪽 폭에서는 합계가 잘린다.
  // 달이 7개 이상이면 촘촘하게(작은 글자·줄인 금액) 적어 합계 칸까지 한 화면·한 쪽에 들어오게 한다. 그래도 넘치면 표만 가로로 민다
  const ledgerDense = ledger.months.length > 6;

  // 운영 요약 옆에 세우는 집계 카드 — 국가별(국가 칸이 2개국 이상일 때). 채널별은 아래 '채널별 비교' 차트가 맡는다
  const countryCard =
    byCountry.length > 1 ? (
      <div key="country" className="rounded-3xl glass-card p-6 break-inside-avoid print:border print:border-border print:shadow-none">
        <h2 className={H2}>국가별 참여</h2>
        <ul className="mt-4 space-y-2">
          {byCountry.map((c) => (
            <li key={c.country} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-sm">
              <span>{countryLabel(c.country)}</span>
              <span className="tabular-nums text-muted-foreground">
                <b className="font-semibold text-foreground">{c.creators}팀</b>
                {c.posts !== c.creators ? ` · 리뷰 ${c.posts}건` : ""}
                {c.followers > 0 ? ` · 팔로워 ${fmtNum(c.followers)}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
    ) : null;
  const summaryCols = r.memo && countryCard ? "md:grid-cols-[1.4fr_1fr] print:grid-cols-[1.4fr_1fr]" : "";

  return (
    <main className={`min-h-dvh bg-canvas text-foreground print:bg-white ${PRINT_LIGHT}`}>
      <div className="mx-auto w-full max-w-4xl px-5 py-8 md:px-8 md:py-12 print:max-w-none print:px-0 print:py-0">
        {/* 상단 바 */}
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.png" alt="루비AI" width={1298} height={410} className="h-5 w-auto invert dark:invert-0 print:!invert" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Review Report</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="print:hidden"><ThemeToggle /></span>
            <PrintButton />
          </div>
        </div>

        {/* 헤더 */}
        <header className="mt-8 rounded-3xl glass-card p-6 md:p-8 print:border print:border-border print:shadow-none">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-foreground">체험단 결과 보고서</span>
            {channels.map((c) => (
              <span key={c} className="rounded-full border border-border px-2.5 py-1">{c}</span>
            ))}
            {campaign?.region && <span>{campaign.region_flag} {campaign.region}</span>}
            {campaign?.category && <span>· {campaign.category_emoji} {campaign.category}</span>}
          </div>
          <h1 className="display mt-3 break-keep text-2xl font-semibold md:text-3xl" style={{ textWrap: "balance" }}>{r.title}</h1>
          <div className="mt-3 grid gap-x-8 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2">
            {r.business_name && <div><span className="text-foreground">브랜드 · 매장</span> {r.business_name}</div>}
            <div>
              <span className="text-foreground">{author.kind === "advertiser" ? (author.advertiser_kind === "agency" ? "운영 대행사" : "광고주") : "작성"}</span> {author.name}
            </div>
            {period && <div><span className="text-foreground">진행 기간</span> {period}</div>}
            <div><span className="text-foreground">참여 · 게시</span> {t.creators}명 · 리뷰 {t.posts}건{r.recruit_count ? ` (모집 ${r.recruit_count}명)` : ""}{byCountry.length > 1 ? ` · ${byCountry.length}개국` : ""}</div>
            <div><span className="text-foreground">작성일</span> {fmtDate(r.updated_at)}</div>
          </div>
        </header>

        {/* 핵심 지표 */}
        <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 print:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.l} className="rounded-2xl glass-card px-4 py-4 break-inside-avoid print:border print:border-border print:shadow-none">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k.l}</div>
              {k.v != null ? (
                <div className="display mt-1 text-2xl font-semibold tabular-nums">{k.v}</div>
              ) : (
                <div className="mt-1 flex h-8 items-center"><Unmeasured /></div>
              )}
              <div className="mt-0.5 text-xs text-muted-foreground">{k.s}</div>
            </div>
          ))}
        </section>

        {/* 운영 메모 + 국가별 집계 */}
        {(r.memo || countryCard) && (
          <section className={`mt-6 grid items-start gap-4 ${summaryCols}`}>
            {r.memo && (
              <div className="rounded-3xl border border-accent/25 bg-accent-soft/30 p-6 break-inside-avoid print:border print:border-border print:bg-white">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink">운영 요약</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed md:text-[15px]">{r.memo}</p>
              </div>
            )}
            {countryCard}
          </section>
        )}

        {/* 월별 추이 — 게시 수와 반응 수를 따로 그린다(눈금이 다른 두 값을 한 축에 겹치지 않는다) */}
        {showMonthly && (
          <section className={`mt-6 ${CARD}`}>
            <div className={HEAD}>
              <h2 className={H2}>월별 추이</h2>
              <span className="text-xs text-muted-foreground">
                게시일 기준{monthly.undated > 0 ? ` · 게시일 없는 ${monthly.undated}건 제외` : ""}{monthly.clipped ? " · 최근 12개월" : ""}
              </span>
            </div>
            <div className="mt-5 grid gap-x-10 gap-y-8 break-inside-avoid md:grid-cols-2 print:grid-cols-2">
              <div>
                <h3 className={H3}>게시 수 <span className="font-normal text-muted-foreground">· 건</span></h3>
                <div className="mt-3 space-y-4">
                  {series.map((s, i) => (
                    <div key={s.name ?? "all"}>
                      {s.name && <div className="mb-1 text-xs font-medium">{s.name}</div>}
                      <ColumnChart data={columns(s.buckets, (b) => b.posts, "게시", "건", s.name)} max={maxPosts} height={chartHeight} showAxis={i === series.length - 1} format={fmtFull} />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className={H3}>반응 수 <span className="font-normal text-muted-foreground">· 좋아요·댓글·저장·공유 합</span></h3>
                {anyMonthlyEng ? (
                  <>
                    <div className="mt-3 space-y-4">
                      {series.map((s, i) => (
                        <div key={s.name ?? "all"}>
                          {s.name && <div className="mb-1 text-xs font-medium">{s.name}</div>}
                          <ColumnChart data={columns(s.buckets, engOf, "반응", "", s.name)} max={maxEng} height={chartHeight} showAxis={i === series.length - 1} format={fmtNum} />
                        </div>
                      ))}
                    </div>
                    {anyMonthlyGap && <p className="mt-2 text-[11px] text-muted-foreground">– 표시는 그 달 게시물에 반응 수치가 없다는 뜻입니다(미측정).</p>}
                  </>
                ) : (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl bg-muted/50 px-4 py-6 text-sm text-muted-foreground [print-color-adjust:exact]">
                    <Unmeasured /> 반응 수치가 입력된 게시물이 없습니다.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 월별 성과 표 — 채널마다 달을 가로로, 지표를 세로로. 확인하지 못한 값은 미측정, 잴 것이 없는 칸은 — */}
        {showLedger && (
          <section className={`mt-6 ${CARD}`}>
            <div className={HEAD}>
              <h2 className={H2}>월별 성과 표</h2>
              <span className="text-xs text-muted-foreground">
                게시일 기준 · {ledger.months.length}개월{ledger.undated > 0 ? ` · 게시일 없는 ${ledger.undated}건 제외` : ""}{ledger.clipped ? " · 최근 12개월" : ""}
              </span>
            </div>
            <div className="mt-5 space-y-7">
              {ledger.blocks.map((b) => (
                <div key={b.channel} className="min-w-0 break-inside-avoid">
                  <h3 className={H3}>
                    {ledgerTitle(b.channel)} <span className="font-normal text-muted-foreground">· 게시 {b.posts}건</span>
                  </h3>
                  <div className="mt-2 overflow-x-auto print:overflow-visible">
                    <table className={`w-full text-xs print:text-[10px] ${ledgerDense ? "" : "sm:text-sm"}`}>
                      <caption className="sr-only">{ledgerTitle(b.channel)} 월별 성과</caption>
                      <colgroup>
                        <col style={{ width: `${ledgerLabelPct}%` }} />
                        {Array.from({ length: ledgerCols }, (_, k) => <col key={k} style={{ width: `${(100 - ledgerLabelPct) / ledgerCols}%` }} />)}
                      </colgroup>
                      <thead>
                        <tr className="border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground print:text-[9px]">
                          <th scope="col" className="pb-2 pr-2 text-left font-medium">지표</th>
                          {ledger.months.map((m) => (
                            <th key={m} scope="col" className="pb-2 pl-2 text-right font-medium whitespace-nowrap" title={monthLong(m)}>{ledgerMonthLabel(m)}</th>
                          ))}
                          <th scope="col" className="pb-2 pl-3 text-right font-medium whitespace-nowrap text-foreground">합계</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledgerRows.map((row, i) => {
                          const line = b.lines[row.key];
                          return (
                            <tr key={row.key} className={`border-b last:border-0 ${row.top && i > 0 ? "border-t border-t-border" : ""} border-b-border/60`}>
                              <th scope="row" className={`py-1.5 pr-2 text-left whitespace-nowrap ${row.strong ? "font-semibold" : "font-normal"}`}>
                                {row.label}{row.unit && <span className="text-[11px] font-normal text-muted-foreground print:text-[9px]"> ({row.unit})</span>}
                              </th>
                              {line.months.map((c, k) => (
                                <td key={ledger.months[k]} className="py-1.5 pl-2 text-right tabular-nums whitespace-nowrap">{ledgerCell(c)}</td>
                              ))}
                              <td className={`py-1.5 pl-3 text-right tabular-nums whitespace-nowrap ${typeof line.total === "number" ? "font-semibold" : ""}`}>{ledgerCell(line.total)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
              게시물 수치는 게시일이 속한 달에 싣습니다. 미측정은 확인하지 못한 값이고, — 는 잴 것이 없는 칸입니다(그 달에 게시가 없거나, 달·채널로 나누지 않고 적은 값).
              {ledgerDense ? " 딱 떨어지는 큰 금액은 만 단위로 줄여 적었습니다." : ""}
              {ledger.hasCommon && ledger.blocks.length > 1 ? " 전체에는 채널을 나누지 않고 적은 값이 더해져 있습니다." : ""}
              {ledger.hasEntries ? " 광고비·체험단 방문·매장 클릭·예약은 운영자가 달마다 적은 값입니다." : ""}
            </p>
          </section>
        )}

        {/* 채널별 비교 — 채널 순서는 세 칸 모두 같다(게시 수 많은 순) */}
        {byChannel.length >= 2 && (
          <section className={`mt-6 ${CARD}`}>
            <div className={HEAD}>
              <h2 className={H2}>채널별 비교</h2>
              <span className="text-xs text-muted-foreground">게시 수가 많은 순</span>
            </div>
            <div className="mt-5 grid gap-x-8 gap-y-6 break-inside-avoid md:grid-cols-3 print:grid-cols-3">
              <div>
                <h3 className={`${H3} mb-3`}>게시 수</h3>
                <BarList labelClass="[--lw:5.5rem]" max={Math.max(...byChannel.map((c) => c.posts))} format={(n) => `${fmtFull(n)}건`} data={byChannel.map((c) => ({ key: c.channel, label: shortChannel(c.channel), value: c.posts, title: `${channelLabel(c.channel)} · 게시 ${c.posts}건 · 크리에이터 ${c.creators}명` }))} />
              </div>
              <div>
                <h3 className={`${H3} mb-3`}>팔로워 도달</h3>
                <BarList labelClass="[--lw:5.5rem]" max={Math.max(0, ...byChannel.map((c) => c.followers ?? 0))} format={fmtNum} data={byChannel.map((c) => ({ key: c.channel, label: shortChannel(c.channel), value: c.followers, title: `${channelLabel(c.channel)} · 팔로워 ${c.followers == null ? "미측정" : fmtFull(c.followers)}` }))} />
              </div>
              <div>
                <h3 className={`${H3} mb-3`}>반응 수</h3>
                <BarList labelClass="[--lw:5.5rem]" max={Math.max(0, ...byChannel.map((c) => c.engagement ?? 0))} format={fmtNum} data={byChannel.map((c) => ({ key: c.channel, label: shortChannel(c.channel), value: c.engagement, title: `${channelLabel(c.channel)} · 반응 ${c.engagement == null ? "미측정" : fmtFull(c.engagement)}` }))} />
              </div>
            </div>
          </section>
        )}

        {/* 성과 지표와 측정 범위 — 확인하지 못한 항목은 미측정. 수치가 하나도 없는(링크만 올린) 보고서에는 표를 세우지 않는다 */}
        {rows.length > 0 && (measuredCount > 0 || adSpend != null) && (
          <section className={`mt-6 ${CARD}`}>
            <div className={HEAD}>
              <h2 className={H2}>성과 지표</h2>
              <span className="text-xs text-muted-foreground">{metricCount}개 중 {measuredCount}개 측정 · {metricCount - measuredCount}개 미측정</span>
            </div>
            <table className="mt-4 w-full text-sm print:text-[11px] [&_tr]:break-inside-avoid">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-3 font-medium">지표</th>
                  <th className="pb-2 pr-3 text-right font-medium">합계</th>
                  <th className="hidden pb-2 pr-3 text-right font-medium sm:table-cell print:table-cell">평균</th>
                  <th className="w-[38%] pb-2 pl-3 font-medium sm:w-[30%]">측정 범위</th>
                </tr>
              </thead>
              <tbody>
                {metricRows.map((x) => (
                  <tr key={x.l} className="border-b border-border/60">
                    <td className="py-2.5 pr-3 font-medium whitespace-nowrap">{x.l}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{x.m.total == null ? <Unmeasured /> : fmtFull(x.m.total)}</td>
                    <td className="hidden py-2.5 pr-3 text-right text-xs tabular-nums text-muted-foreground sm:table-cell print:table-cell">{x.avg ?? "—"}</td>
                    <td className="py-2.5 pl-3"><CoverageMeter measured={x.m.measured} of={x.m.of} /></td>
                  </tr>
                ))}
                {storeRows.map((x) => (
                  <tr key={x.l} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 pr-3 font-medium whitespace-nowrap">{x.l}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{x.v == null ? <Unmeasured /> : fmtFull(x.v)}</td>
                    <td className="hidden py-2.5 pr-3 text-right text-xs text-muted-foreground sm:table-cell print:table-cell">—</td>
                    <td className="py-2.5 pl-3 text-xs text-muted-foreground">{x.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              측정 범위는 게시물 {rows.length}건 가운데 값이 입력된 건수입니다. 값이 없는 지표는 0 이 아니라 미측정으로 표시합니다.
              {rate ? ` 팔로워 대비 반응률은 ${fmtRate(rate.rate)}입니다(팔로워와 반응이 모두 입력된 ${rate.posts}건 기준).` : ""}
            </p>
          </section>
        )}

        {/* 광고비 효율 — 광고비가 입력된 보고서만 */}
        {cost && adSpend != null && (
          <section className={`mt-6 ${CARD}`}>
            <div className={HEAD}>
              <h2 className={H2}>광고비 효율</h2>
              <span className="text-xs text-muted-foreground">광고비 ÷ 성과</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 break-inside-avoid md:grid-cols-4 print:grid-cols-4">
              {[
                { l: "광고비", v: fmtWon(adSpend), s: r.ad_spend == null ? "월별 입력 합계" : period ? "진행 기간 합계" : "보고서 전체" },
                { l: "게시 1건당", v: cost.perPost == null ? null : fmtWon(cost.perPost), s: `게시 ${rows.length}건` },
                { l: "반응 1건당", v: cost.perEngagement == null ? null : fmtWon(cost.perEngagement), s: eng.total != null ? `반응 ${fmtNum(eng.total)}` : "반응 수치 없음" },
                cost.perMille != null || cost.perView == null
                  ? { l: "노출 1,000회당", v: cost.perMille == null ? null : fmtWon(cost.perMille), s: stats.impressions.total != null ? `노출 ${fmtNum(stats.impressions.total)}` : "노출 수치 없음" }
                  : { l: "조회 1회당", v: fmtWon(cost.perView), s: `조회 ${fmtNum(stats.views.total ?? 0)}` },
              ].map((k) => (
                <div key={k.l} className="rounded-2xl bg-muted/50 px-3 py-3 sm:px-4 [print-color-adjust:exact]">
                  <div className="text-[11px] text-muted-foreground">{k.l}</div>
                  {k.v != null ? <div className="mt-1 text-[15px] font-semibold tabular-nums leading-7 sm:text-lg">{k.v}</div> : <div className="mt-1 flex h-7 items-center"><Unmeasured /></div>}
                  <div className="mt-0.5 text-[11px] text-muted-foreground">{k.s}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 반응 상위 게시물 */}
        {top.length >= 2 && (
          <section className={`mt-6 ${CARD}`}>
            <div className={HEAD}>
              <h2 className={H2}>반응 상위 게시물</h2>
              <span className="text-xs text-muted-foreground">좋아요·댓글·저장·공유 합 · 상위 {top.length}건</span>
            </div>
            <div className="mt-5">
              <BarList
                labelClass="[--lw:7rem] sm:[--lw:9.5rem] print:[--lw:9.5rem]"
                max={top[0].engagement}
                format={fmtFull}
                data={top.map(({ row: x, engagement }) => ({
                  key: x.id,
                  label: (
                    <a href={x.post_url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                      <span className="tabular-nums text-muted-foreground">#{x.seq}</span> {x.creator_name || "리뷰"}
                    </a>
                  ),
                  sub: `${shortChannel(x.channel)}${x.posted_at ? ` · ${fmtShort(x.posted_at)}` : ""}`,
                  value: engagement,
                  title: [
                    x.likes != null ? `좋아요 ${fmtFull(x.likes)}` : null,
                    x.comments != null ? `댓글 ${fmtFull(x.comments)}` : null,
                    x.saves != null ? `저장 ${fmtFull(x.saves)}` : null,
                    x.shares != null ? `공유 ${fmtFull(x.shares)}` : null,
                  ].filter(Boolean).join(" · "),
                }))}
              />
            </div>
          </section>
        )}

        {/* 리뷰 링크 */}
        <section className="mt-6 rounded-3xl glass-card p-6 print:border print:border-border print:shadow-none">
          <div className={HEAD}>
            <h2 className={H2}>리뷰 콘텐츠</h2>
            <span className="text-xs text-muted-foreground">{t.posts}건{f.total != null ? ` · 팔로워 합 ${fmtNum(f.total)}` : ""}{stats.likes.total != null ? ` · 좋아요 ${fmtNum(stats.likes.total)}` : ""}</span>
          </div>
          {rows.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">등록된 리뷰 링크가 없습니다.</p>
          ) : (
            <div className="mt-4 overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[640px] text-sm print:min-w-0 print:text-[11px] print:[&_td]:pr-2 print:[&_th]:pr-2">
                <thead>
                  <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                    <th className="pb-2 pr-3 font-medium">#</th>
                    {anyDate && <th className="pb-2 pr-3 font-medium">게시일</th>}
                    {anyCountry && <th className="pb-2 pr-3 font-medium">국가</th>}
                    <th className="pb-2 pr-3 font-medium">채널</th>
                    {anyCreatorInfo && <th className="pb-2 pr-3 font-medium whitespace-nowrap">크리에이터</th>}
                    {anyFollowers && <th className="pb-2 pr-3 font-medium whitespace-nowrap">팔로워</th>}
                    <th className="pb-2 pr-3 font-medium">리뷰</th>
                    {anyReactions && <th className="pb-2 pr-3 font-medium">반응</th>}
                    {anyNote && <th className="min-w-[7rem] pb-2 font-medium print:min-w-0">비고</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((x) => (
                    <tr key={x.id} className="border-b border-border/60 last:border-0 align-top">
                      <td className="py-2.5 pr-3 tabular-nums text-muted-foreground">{x.seq}</td>
                      {anyDate && <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">{fmtShort(x.posted_at)}</td>}
                      {anyCountry && <td className="py-2.5 pr-3 whitespace-nowrap">{countryLabel(x.country) || "—"}</td>}
                      <td className="py-2.5 pr-3 whitespace-nowrap print:whitespace-normal">{channelLabel(x.channel)}</td>
                      {anyCreatorInfo && (
                        <td className="min-w-[4.5rem] break-keep py-2.5 pr-3">
                          {x.creator_url ? (
                            <a href={x.creator_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium underline underline-offset-2">
                              {x.creator_name || hostOf(x.creator_url)} <ExternalLink className="size-3" />
                            </a>
                          ) : (
                            <span className="font-medium">{x.creator_name ?? "—"}</span>
                          )}
                        </td>
                      )}
                      {anyFollowers && <td className="py-2.5 pr-3 tabular-nums">{x.followers == null ? "—" : fmtNum(x.followers)}</td>}
                      <td className="py-2.5 pr-3">
                        <a href={x.post_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success print:text-[10px]">
                          게시 완료 <ExternalLink className="size-3" />
                        </a>
                        <div className="mt-0.5 max-w-[180px] truncate text-[11px] text-muted-foreground print:hidden" title={x.post_url}>
                          {x.post_url.replace(/^https?:\/\//, "")}
                        </div>
                      </td>
                      {anyReactions && (
                        <td className="py-2.5 pr-3 tabular-nums text-xs text-muted-foreground print:text-[10px]">
                          {[
                            x.likes != null ? `♥ ${fmtNum(x.likes)}` : null,
                            x.comments != null ? `💬 ${fmtNum(x.comments)}` : null,
                            x.saves != null ? `저장 ${fmtNum(x.saves)}` : null,
                            x.shares != null ? `공유 ${fmtNum(x.shares)}` : null,
                            x.impressions != null ? `노출 ${fmtNum(x.impressions)}` : null,
                            x.views != null ? `조회 ${fmtNum(x.views)}` : null,
                          ].filter(Boolean).map((s, i) => (
                            // 구분점은 묶음 밖에 둔다 — 수치가 여섯 개까지 붙어도 항목 사이에서 줄이 바뀌게
                            <Fragment key={i}>{i > 0 ? " · " : ""}<span className="whitespace-nowrap">{s}</span></Fragment>
                          ))}
                          {x.likes == null && x.comments == null && x.saves == null && x.shares == null && x.impressions == null && x.views == null ? "미측정" : null}
                        </td>
                      )}
                      {anyNote && <td className="min-w-[7rem] py-2.5 text-xs leading-snug text-muted-foreground print:min-w-0 print:text-[10px]">{x.note ?? ""}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {proofs.length > 0 && (
          <section className="mt-6 rounded-3xl glass-card p-6 print:border print:border-border print:shadow-none">
            <div className={HEAD}>
              <h2 className={H2}>증빙 자료</h2>
              <span className="text-xs text-muted-foreground">플랫폼 통계 화면 캡처 {proofs.length}장</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground print:hidden">수치의 근거가 되는 플랫폼 통계 화면입니다. 캡처를 누르면 원본 크기로 열립니다.</p>
            <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 print:grid-cols-2">
              {proofs.map((p) => {
                const src = `${proofBase}/${p.id}`;
                const tag = [p.month ? `${p.month.slice(0, 4)}년 ${Number(p.month.slice(5, 7))}월` : null, p.channel ? shortChannel(p.channel) : null].filter(Boolean).join(" · ");
                // 가로로 넓은 화면(PC 통계)은 두 칸을 다 써야 숫자가 읽힌다. 세로 화면(휴대폰 캡처)은 한 칸
                const wide = !!p.width && !!p.height && p.width / p.height >= 1.25;
                return (
                  <figure key={p.id} className={`min-w-0 break-inside-avoid ${wide ? "sm:col-span-2 print:col-span-2" : ""}`}>
                    <a href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl border border-border bg-muted/40 print:bg-white">
                      {/* 비공개 파일을 토큰 주소로 받는다 — 이미지 최적화(next/image)를 거치지 않는다 */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`${tag || "플랫폼 통계"} 캡처${p.caption ? ` — ${p.caption}` : ""}`}
                        width={p.width ?? undefined}
                        height={p.height ?? undefined}
                        className={`mx-auto block h-auto w-auto max-w-full object-contain ${wide ? "max-h-[36rem] print:max-h-[12cm]" : "max-h-[30rem] print:max-h-[11cm]"}`}
                      />
                    </a>
                    {(tag || p.caption) && (
                      <figcaption className="mt-2 break-keep text-xs leading-relaxed">
                        {tag && <span className="whitespace-nowrap font-medium">{tag}</span>}
                        {tag && p.caption ? <span className="text-muted-foreground"> — </span> : null}
                        {p.caption && <span className="break-words text-muted-foreground">{p.caption}</span>}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        {campaign?.is_public && (
          <section className="mt-6 rounded-3xl glass-card p-5 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">연결된 캠페인</div>
                <div className="mt-1 text-sm font-medium">{campaign.title}</div>
              </div>
              <Link href={`/c/${campaign.id}`} className="inline-flex items-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-medium hover:bg-muted">
                루비AI 캠페인 페이지 <ExternalLink className="size-3" />
              </Link>
            </div>
          </section>
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>{fmtDate(data.generated_at)} 기준 · 팔로워·반응 수치는 등록 시점의 입력값이며, 미측정은 값을 확인하지 못한 항목입니다.</span>
          <span>© 2026 루비AI · luby.im</span>
        </footer>
      </div>
    </main>
  );
}
