import type { Metadata } from "next";
import { LreChrome, LreChromeFooter } from "@/components/landing-re/LreChrome";
import { getTranslationMap, translateCards } from "@/lib/i18n/campaign-translations";
import { withLang } from "@/lib/i18n/app-locale-shared";
import "@/app/lre-chrome.css";

import { unstable_cache } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Coins, Users, Gift } from "lucide-react";
import { getStaticSupabase } from "@/lib/supabase/static";
import { getSiteUrl, SITE } from "@/lib/seo/site";
import type { Locale } from "@/lib/i18n/config";
import { publicCampaignDict, localePrefix } from "@/lib/i18n/public-campaign";
import { fetchUICatalog } from "@/lib/cache/ui-catalog";
import { categoryLabel, regionLabel, promotionTypeLabel, isPurchaseType } from "@/lib/i18n/app/catalog";
import { PendingNavArea } from "@/components/dashboard/PendingNavArea";
import { GuestOnly } from "@/components/public/GuestOnly";

const PAGE_SIZE = 24;

type Card = {
  id: string;
  title: string;
  business_name: string;
  thumbnail_url: string | null;
  point_amount: number;
  /** 제공 내역 합계(원). 영문·중문 카드에서 '무료 체험 ₩N 상당'을 포인트보다 먼저 보여 준다(2026-10-12 체험 중심) */
  offer_value?: number;
  recruit_count: number;
  recruit_end: string;
  always_open: boolean;
  created_at: string;
  region: { name: string; flag: string } | null;
  category: { name: string; emoji: string } | null;
  promotion: string | null;
  channels: string[];
  applied: number;
};
type Directory = {
  total: number;
  items: Card[];
  channels: { slug: string; name: string }[];
  regions: { id: string; name: string; flag: string }[];
};

export type DirectoryParams = { channel?: string; region?: string; page?: string; sort?: string };
const SORTS = ["deadline", "new", "points"] as const;
type Sort = (typeof SORTS)[number];

/** 로그인 여부와 무관한 공개 목록이라 조합별로 60초 캐시한다(필터를 눌러도 DB 왕복이 반복되지 않게) */
const listPublicCampaigns = unstable_cache(
  async (page: number, channel: string | null, region: string | null, sort: Sort): Promise<Directory> => {
    const { data } = await getStaticSupabase().rpc("list_public_campaigns", {
      p_limit: PAGE_SIZE,
      p_offset: (page - 1) * PAGE_SIZE,
      p_channel: channel,
      p_region: region,
      p_sort: sort,
    });
    return (data as Directory | null) ?? { total: 0, items: [], channels: [], regions: [] };
  },
  ["public-campaign-directory"],
  { revalidate: 60, tags: ["public-campaigns"] }
);

async function fetchDirectory(params: DirectoryParams): Promise<Directory & { page: number }> {
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const channel = params.channel && /^[a-z0-9_-]{1,32}$/.test(params.channel) ? params.channel : null;
  const region = params.region && /^[0-9a-f-]{36}$/.test(params.region) ? params.region : null;
  const sort: Sort = (SORTS as readonly string[]).includes(params.sort ?? "") ? (params.sort as Sort) : "deadline";
  const d = await listPublicCampaigns(page, channel, region, sort);
  return { ...d, page };
}

export function buildDirectoryMetadata(locale: Locale): Metadata {
  const t = publicCampaignDict[locale];
  const base = getSiteUrl();
  const url = `${base}${localePrefix(locale)}/c`;
  return {
    title: locale === "ko" ? t.dirMetaTitle : { absolute: `${t.dirMetaTitle} — Luby AI` },
    description: t.dirMetaDesc,
    alternates: {
      canonical: url,
      languages: { "ko-KR": `${base}/c`, en: `${base}/en/c`, "zh-CN": `${base}/zh/c`, "x-default": `${base}/c` },
    },
    openGraph: { title: t.dirMetaTitle, description: t.dirMetaDesc, url, type: "website", siteName: locale === "ko" ? SITE.name : "Luby AI", images: [{ url: "/og.png", width: 1280, height: 720 }] },
  };
}

/** 공개 캠페인 디렉터리 — 모집중 캠페인 카드 목록 (KR/EN/CN, 로그인 불필요) */
export async function PublicCampaignDirectory({ locale, params }: { locale: Locale; params: DirectoryParams }) {
  // 공개 RPC 는 한국어 이름만 준다 — 영문·중문은 카탈로그 이름 매칭으로 바꾼다(PublicCampaignView 와 같은 방식)
  const catalog = locale === "ko" ? null : await fetchUICatalog();
  const regionName = (name: string | undefined) => { if (!name || !catalog) return name ?? ""; const r = catalog.regions.find((x) => x.name === name); return r ? regionLabel(r, locale) : name; };
  const categoryName = (name: string | undefined) => { if (!name || !catalog) return name ?? ""; const k = catalog.categories.find((x) => x.name === name); return k ? categoryLabel(k, locale) : name; };
  const t = publicCampaignDict[locale];
  const pfx = localePrefix(locale);
  // 서버에서 쿠키를 읽지 않는다 — 로그인 여부에 따른 조각은 클라이언트에서 판단(CDN 캐시 유지)
  const dir = await fetchDirectory(params);
  // /en, /zh 는 카드 제목·상호를 AI 번역본으로 (없으면 원문)
  dir.items = translateCards(dir.items, await getTranslationMap(dir.items.map((c) => c.id), locale));
  const totalPages = Math.max(1, Math.ceil(dir.total / PAGE_SIZE));
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(t.dateFmt, { timeZone: "Asia/Seoul", month: "short", day: "numeric" });

  const qs = (over: Partial<DirectoryParams>) => {
    const n = new URLSearchParams();
    const merged = { channel: params.channel, region: params.region, sort: params.sort, ...over };
    if (merged.channel) n.set("channel", merged.channel);
    if (merged.region) n.set("region", merged.region);
    if (merged.sort && merged.sort !== "deadline") n.set("sort", merged.sort);
    if (merged.page && merged.page !== "1") n.set("page", merged.page);
    const s = n.toString();
    return `${pfx}/c${s ? `?${s}` : ""}`;
  };
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-xs transition-colors ${active ? "border-foreground bg-foreground text-background" : "border-border bg-background hover:bg-muted"}`;

  const signupHref = withLang(`/signup?role=influencer&redirect=${encodeURIComponent("/dashboard/campaigns")}`, locale);

  return (
    <main lang={locale === "zh" ? "zh-CN" : locale} className="lre-offset min-h-dvh bg-canvas">
      <LreChrome
        locale={locale}
        langHrefs={{ ko: "/c", en: "/en/c", zh: "/zh/c" }}
        loginHref={withLang("/login?redirect=/dashboard/campaigns", locale)}
        joinHref={signupHref}
        dashboardLabel={t.dashboard}
      />

      <div className="mx-auto w-full max-w-6xl px-5 py-8 lg:py-12">
        <header className="max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink">{t.dirEyebrow} · {t.dirCount(dir.total)}</div>
          <h1 className="display-lre-hero mt-2 break-keep" style={{ textWrap: "balance" }}>{t.dirTitle}</h1>
          <p className="mt-3 text-sm text-muted-foreground md:text-base">{t.dirSubtitle}</p>
        </header>

        {/* Filters */}
        <PendingNavArea>
        <div className="mt-7 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] uppercase tracking-wider text-muted-foreground">{t.dirChannel}</span>
            <Link data-pending-nav href={qs({ channel: undefined, page: undefined })} className={chip(!params.channel)}>{t.dirAll}</Link>
            {dir.channels.map((c) => (
              <Link key={c.slug} data-pending-nav href={qs({ channel: params.channel === c.slug ? undefined : c.slug, page: undefined })} className={chip(params.channel === c.slug)}>{c.name}</Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] uppercase tracking-wider text-muted-foreground">{t.dirSort}</span>
            {SORTS.map((k) => {
              const active = ((SORTS as readonly string[]).includes(params.sort ?? "") ? params.sort : "deadline") === k;
              return (
                <Link key={k} data-pending-nav href={qs({ sort: k === "deadline" ? undefined : k, page: undefined })} className={chip(active)}>
                  {k === "deadline" ? t.dirSortDeadline : k === "new" ? t.dirSortNew : t.dirSortPoints}
                </Link>
              );
            })}
          </div>
          {dir.regions.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] uppercase tracking-wider text-muted-foreground">{t.dirRegion}</span>
              <Link data-pending-nav href={qs({ region: undefined, page: undefined })} className={chip(!params.region)}>{t.dirAll}</Link>
              {dir.regions.map((r) => (
                <Link key={r.id} data-pending-nav href={qs({ region: params.region === r.id ? undefined : r.id, page: undefined })} className={chip(params.region === r.id)}>{r.flag} {regionName(r.name)}</Link>
              ))}
            </div>
          )}
        </div>

        {/* Cards */}
        {dir.items.length === 0 ? (
          <div className="mt-10 rounded-3xl glass-card p-10 text-center text-sm text-muted-foreground">{t.dirEmpty}</div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dir.items.map((c, idx) => {
              const daysLeft = Math.ceil((new Date(c.recruit_end).getTime() - Date.now()) / 864e5);
              const badge = c.always_open ? t.statusAlways : daysLeft <= 0 ? t.closesToday : t.closesIn(daysLeft);
              const urgent = !c.always_open && daysLeft <= 3;
              return (
                <li key={c.id}>
                  <Link href={`${pfx}/c/${c.id}?src=dir`} className="group flex h-full flex-col overflow-hidden rounded-3xl glass-card transition-transform hover:-translate-y-0.5">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      <Image
                        src={c.thumbnail_url ?? withLang(`/api/og/campaign/${c.id}`, locale)}
                        alt={c.title}
                        fill
                        sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                        priority={idx < 2}
                        className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${c.thumbnail_url ? "" : "object-left"}`}
                      />
                      <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur ${urgent ? "bg-warning-soft text-warning" : "bg-background/90 text-foreground"}`}>{badge}</span>
                      {c.applied < c.recruit_count && (
                        <span className="absolute right-3 top-3 rounded-full bg-accent-strong px-2.5 py-1 text-[11px] font-semibold text-white shadow-pink-sm">{t.spotsLeft(c.recruit_count - c.applied)}</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                        {c.region && <span>{c.region.flag} {regionName(c.region.name)}</span>}
                        {c.category && <span>· {c.category.emoji} {categoryName(c.category.name)}</span>}
                        {c.promotion && <span>· {promotionTypeLabel({ name: c.promotion }, locale)}</span>}
                      </div>
                      <h2 className="mt-1.5 line-clamp-2 break-keep text-base font-semibold leading-snug">{c.title}</h2>
                      <div className="mt-0.5 text-xs text-muted-foreground">{c.business_name}</div>
                      {c.channels.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {c.channels.slice(0, 3).map((ch) => (
                            <span key={ch} className="rounded-full bg-muted px-2 py-0.5 text-[11px]">{ch}</span>
                          ))}
                          {c.channels.length > 3 && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">{t.more(c.channels.length - 3)}</span>}
                        </div>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                        {/* 보상 표기 — 공유 카드(/api/og/campaign)와 같은 규칙.
                            영·중은 무료 체험 가치를 먼저, 포인트가 0 이면 한국어도 '0P' 대신 체험 가치(없으면 '제공 혜택').
                            구매형은 크리에이터가 직접 구매하므로 '무료 체험'을 쓰지 않는다(2026-12-22) */}
                        {(c.offer_value ?? 0) >= 1000 && !isPurchaseType(c.promotion) && (locale !== "ko" || c.point_amount <= 0) ? (
                          <span className="inline-flex min-w-0 flex-col">
                            <span className="inline-flex items-center gap-1 font-semibold"><Gift className="size-3.5 text-accent-ink" /> {t.freeWorth((c.offer_value ?? 0).toLocaleString())}</span>
                            {c.point_amount > 0 && <span className="text-[11px] text-muted-foreground">{t.pointsPlus(c.point_amount.toLocaleString())}</span>}
                          </span>
                        ) : c.point_amount > 0 ? (
                          <span className="inline-flex items-center gap-1 font-semibold"><Coins className="size-3.5 text-accent-ink" /> {c.point_amount.toLocaleString()}P</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold"><Gift className="size-3.5 text-accent-ink" /> {t.benefit}</span>
                        )}
                        <span className="inline-flex items-center gap-1 text-muted-foreground"><Users className="size-3.5" /> {t.people(c.recruit_count)} · {t.applied(c.applied)}</span>
                      </div>
                      {!c.always_open && <div className="mt-1 text-[11px] text-muted-foreground">{t.until(fmtDate(c.recruit_end))}</div>}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-3 text-sm" aria-label="pagination">
            {dir.page > 1 ? <Link data-pending-nav href={qs({ page: String(dir.page - 1) })} className="rounded-full border border-border px-4 py-2 hover:bg-muted">{t.dirPrev}</Link> : <span className="rounded-full border border-border px-4 py-2 opacity-40">{t.dirPrev}</span>}
            <span className="text-xs text-muted-foreground">{t.dirPage(dir.page, totalPages)}</span>
            {dir.page < totalPages ? <Link data-pending-nav href={qs({ page: String(dir.page + 1) })} className="rounded-full border border-border px-4 py-2 hover:bg-muted">{t.dirNext}</Link> : <span className="rounded-full border border-border px-4 py-2 opacity-40">{t.dirNext}</span>}
          </nav>
        )}

        {/* Creator CTA */}
        <GuestOnly>
          <section className="mt-12 rounded-3xl border border-accent/30 bg-accent-soft/40 p-6 md:flex md:items-center md:justify-between md:p-8">
            <div>
              <div className="text-lg font-semibold">{t.dirCta}</div>
              <p className="mt-1 text-sm text-muted-foreground">{t.dirCtaSub}</p>
            </div>
            <Link href={signupHref} className="btn-neon mt-4 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium md:mt-0">
              {t.ctaSignup} <ArrowRight className="size-4" />
            </Link>
          </section>
        </GuestOnly>
        </PendingNavArea>
      </div>

      <LreChromeFooter locale={locale} />
    </main>
  );
}
