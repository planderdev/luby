import { ImageResponse } from "next/og";
import { fetchPublicCampaign } from "@/components/PublicCampaignView";
import { getTranslationMap } from "@/lib/i18n/campaign-translations";
import { parseAppLocale } from "@/lib/i18n/app-locale-shared";
import { fetchUICatalog } from "@/lib/cache/ui-catalog";
import { categoryLabel, regionLabel, promotionTypeLabel, isPurchaseType } from "@/lib/i18n/app/catalog";
import type { Locale } from "@/lib/i18n/config";

/** 카드 문구 — ?lang=en|zh 면 제목·상호는 campaign_translations 번역본, 라벨은 여기 (2026-10-07 다국어) */
const OG_UI: Record<Locale, { brand: string; closed: string; always: string; today: string; reward: (p: string) => string; free: (v: string) => string; perks: string; recruit: (n: number) => string; family: string; font: string }> = {
  ko: { brand: "루비AI 체험단 모집", closed: "모집 마감", always: "상시 모집", today: "오늘 마감", reward: (p) => `보상 ${p}`, free: (v) => `무료 체험 ${v}원 상당`, perks: "제공 혜택", recruit: (n) => `모집 ${n}명`, family: "Noto+Sans+KR", font: "NotoKR" },
  en: { brand: "Luby AI campaign", closed: "Closed", always: "Always open", today: "Closes today", reward: (p) => `Reward ${p}`, free: (v) => `Free · worth ₩${v}`, perks: "Perks", recruit: (n) => `${n} creators`, family: "Noto+Sans+KR", font: "NotoKR" },
  zh: { brand: "Luby AI 体验活动", closed: "已截止", always: "长期招募", today: "今天截止", reward: (p) => `奖励 ${p}`, free: (v) => `免费体验 价值₩${v}`, perks: "提供福利", recruit: (n) => `招募 ${n} 人`, family: "Noto+Sans+SC", font: "NotoSC" },
};

/**
 * 캠페인 브랜드 OG 카드 (1200×630). 썸네일이 없어도 제목·브랜드·보상·채널이 보이는 공유 이미지.
 * - 공개 페이지 OG/트위터 메타, 디렉터리·공개 페이지 썸네일 폴백으로 사용
 * - 한글은 Google Fonts 텍스트 서브셋(TTF)으로 로드 (satori 는 woff2 미지원)
 */
export const revalidate = 3600;

const FALLBACK_HEADERS = { "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" };

async function loadFont(text: string, weight: 400 | 700, family = "Noto+Sans+KR"): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
      { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1; rv:10.0)" }, next: { revalidate: 86400 } }
    ).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
    if (!url) return null;
    return await fetch(url, { next: { revalidate: 86400 } }).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

const fmtP = (n: number) => `${n.toLocaleString("ko-KR")}P`;

const STORAGE_PUBLIC = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/`;
const SATORI_IMAGE = /^image\/(png|jpeg|gif)\b/;

async function fetchDataUri(url: string, headers?: Record<string, string>): Promise<string | null> {
  try {
    const r = await fetch(url, { headers, signal: AbortSignal.timeout(5000) });
    const type = (r.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!r.ok || !SATORI_IMAGE.test(type)) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length === 0 || buf.length > 8 * 1024 * 1024) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * 카드에 넣을 썸네일을 data URI 로 준비한다.
 * satori(next/og)는 WebP·AVIF 를 읽지 못하는데, 업로드 화면(lib/image-resize.ts)은 썸네일을 WebP 로 줄여 올린다 —
 * 그대로 <img src> 에 넣으면 오류 없이 사진 자리만 빈 상자로 나온다(2026-12-22 확인).
 * 그래서 Supabase 공개 버킷 이미지는 자체 이미지 최적화(/_next/image)를 거쳐 받는다: Accept 가 JPEG 뿐이면
 * WebP·AVIF 원본은 JPEG 로, PNG·JPEG 는 그 형식 그대로 폭 828px 로 줄어 온다(원본 PNG 수 MB → 수십 KB).
 * 그 경로가 실패하면 원본을 직접 받고(PNG·JPEG·GIF 일 때만), 그것도 안 되면 썸네일 없는 카드로 그린다.
 */
async function loadThumb(url: string, origin: string): Promise<string | null> {
  if (STORAGE_PUBLIC.length > 30 && url.startsWith(STORAGE_PUBLIC)) {
    const optimized = await fetchDataUri(`${origin}/_next/image?url=${encodeURIComponent(url)}&w=828&q=75`, { Accept: "image/jpeg" });
    if (optimized) return optimized;
  }
  return fetchDataUri(url);
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const raw = await fetchPublicCampaign(id);
  if (!raw) return new Response("Not found", { status: 404 });
  const locale: Locale = parseAppLocale(new URL(req.url).searchParams.get("lang")) ?? "ko";
  const ui = OG_UI[locale];
  // /en·/zh: 제목·상호는 번역본(없으면 원문), 지역·분야 이름은 카탈로그 매핑(RPC 는 한국어 이름만 준다)
  const tr = locale === "ko" ? undefined : (await getTranslationMap([raw.id], locale)).get(raw.id);
  const c = { ...raw, title: tr?.title ?? raw.title, business_name: tr?.business_name ?? raw.business_name };
  let regionName = c.region?.name ?? "";
  let categoryName = c.category?.name ?? "";
  if (locale !== "ko") {
    const catalog = await fetchUICatalog();
    const r = catalog.regions.find((x) => x.name === regionName);
    const k = catalog.categories.find((x) => x.name === categoryName);
    if (r) regionName = regionLabel(r, locale);
    if (k) categoryName = categoryLabel(k, locale);
  }

  const daysLeft = Math.ceil((new Date(c.recruit_end).getTime() - Date.now()) / 864e5);
  const status =
    c.status !== "open" ? ui.closed : c.always_open ? ui.always : daysLeft <= 0 ? ui.today : `D-${daysLeft}`;
  const meta = [c.region?.flag ? `${c.region.flag} ${regionName}` : null, c.category ? `${c.category.emoji} ${categoryName}` : null, c.promotion_type ? promotionTypeLabel({ name: c.promotion_type }, locale) : null]
    .filter(Boolean)
    .join("  ·  ");
  const offerValue = (raw.offerings ?? []).reduce((sum, o) => sum + (o.estimated_value ?? 0), 0);
  // 영·중은 무료 체험 가치를 먼저(2026-10-12 결정). 포인트가 0 이면 한국어도 '보상 0P' 대신 체험 가치 → 없으면 '제공 혜택'
  // 구매형은 크리에이터가 직접 구매하므로 '무료 체험'을 쓰지 않는다 — 보상 포인트(없으면 '제공 혜택')로 적는다
  const firstPill =
    offerValue >= 1000 && !isPurchaseType(c.promotion_type) && (locale !== "ko" || c.point_amount <= 0)
      ? ui.free(offerValue.toLocaleString("ko-KR"))
      : c.point_amount > 0
        ? ui.reward(fmtP(c.point_amount))
        : ui.perks;
  const pillsFor = (withThumb: boolean) => [firstPill, ui.recruit(c.recruit_count), ...c.channels.slice(0, withThumb ? 2 : 3)];
  const pills = pillsFor(false);
  const title = c.title.length > 44 ? `${c.title.slice(0, 43)}…` : c.title;

  // 서브셋에 들어갈 글자만 모아 폰트 요청 (작게 유지)
  const text = [title, c.business_name, meta, status, ...pills, ui.brand, "luby.im"].join("");
  const thumbUrl = c.thumbnail_url && /^https?:\/\//.test(c.thumbnail_url) ? c.thumbnail_url : null;
  const [bold, regular, thumb] = await Promise.all([
    loadFont(text, 700, ui.family),
    loadFont(text, 400, ui.family),
    thumbUrl ? loadThumb(thumbUrl, new URL(req.url).origin) : null,
  ]);
  const fonts = [
    ...(bold ? [{ name: ui.font, data: bold, weight: 700 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: ui.font, data: regular, weight: 400 as const, style: "normal" as const }] : []),
  ];

  const card = (withThumb: boolean) => (
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        background: "#050505",
        color: "#ffffff",
        fontFamily: `${ui.font}, sans-serif`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 핑크 글로우 */}
      <div style={{ position: "absolute", right: -160, bottom: -220, width: 620, height: 620, borderRadius: 9999, background: "radial-gradient(circle, rgba(255,42,167,0.45) 0%, rgba(255,42,167,0) 65%)", display: "flex" }} />
      <div style={{ position: "absolute", left: -200, top: -260, width: 520, height: 520, borderRadius: 9999, background: "radial-gradient(circle, rgba(255,42,167,0.18) 0%, rgba(255,42,167,0) 65%)", display: "flex" }} />

      {/* 본문 */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 64px", width: withThumb ? 760 : 1200, height: 630 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, fontWeight: 700, letterSpacing: -0.5 }}>
          <div style={{ width: 14, height: 14, borderRadius: 9999, background: "#ff2aa7", display: "flex" }} />
          <span>{ui.brand}</span>
          <span style={{ marginLeft: 10, padding: "6px 16px", borderRadius: 9999, background: c.status === "open" ? "rgba(255,42,167,0.18)" : "rgba(255,255,255,0.08)", color: c.status === "open" ? "#ff8ed5" : "#9e9ea8", fontSize: 20 }}>{status}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 26, color: "#9e9ea8", fontWeight: 400 }}>{meta}</div>
          <div style={{ fontSize: withThumb ? 54 : 64, fontWeight: 700, lineHeight: 1.15, letterSpacing: -1.5, display: "flex", lineClamp: 2, wordBreak: "keep-all" }}>{title}</div>
          <div style={{ fontSize: 30, color: "#d4d4dc", fontWeight: 400 }}>{c.business_name}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {pillsFor(withThumb).map((p, i) => (
            <div key={i} style={{ display: "flex", padding: "10px 20px", borderRadius: 9999, border: "1.5px solid rgba(255,255,255,0.16)", background: i === 0 ? "#ff2aa7" : "rgba(255,255,255,0.05)", color: "#fff", fontSize: 23, fontWeight: i === 0 ? 700 : 400 }}>{p}</div>
          ))}
        </div>
      </div>

      {withThumb && thumb && (
        <div style={{ position: "absolute", right: 64, top: 56, width: 360, height: 518, borderRadius: 32, overflow: "hidden", display: "flex", border: "1.5px solid rgba(255,255,255,0.12)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb} alt="" width={360} height={518} style={{ objectFit: "cover", width: 360, height: 518 }} />
        </div>
      )}

      <div style={{ position: "absolute", right: 64, bottom: 40, fontSize: 20, color: "#6b6b76", display: withThumb ? "none" : "flex" }}>luby.im</div>
    </div>
  );

  try {
    return new ImageResponse(card(!!thumb), { width: 1200, height: 630, fonts, headers: FALLBACK_HEADERS });
  } catch {
    // 썸네일 디코드 실패 등 → 썸네일 없는 카드로 재시도
    return new ImageResponse(card(false), { width: 1200, height: 630, fonts, headers: FALLBACK_HEADERS });
  }
}
