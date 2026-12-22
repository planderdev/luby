import type { Metadata } from "next";
import { LreChrome, LreChromeFooter } from "@/components/landing-re/LreChrome";
import "@/app/lre-chrome.css";

import { unstable_cache } from "next/cache";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, Users, Coins, MapPin, Tag, ArrowRight, Building2, Globe, CheckCircle2 } from "lucide-react";
import { getStaticSupabase } from "@/lib/supabase/static";
import { getSiteUrl, SITE } from "@/lib/seo/site";
import { publicCampaignDict, localePrefix } from "@/lib/i18n/public-campaign";
import type { Locale } from "@/lib/i18n/config";
import { CampaignCta, CampaignShareButton } from "@/components/public/CampaignCta";
import { ViewBeacon } from "@/components/ViewBeacon";
import { getTranslationMap, getTranslationFor, getTranslatedLocales, translateCards, translateCampaignView } from "@/lib/i18n/campaign-translations";
import { EXTRA_CONTENT_LANGS, BASE_LANG_NATIVE, type ExtraContentLang } from "@/lib/i18n/content-langs";
import { withLang } from "@/lib/i18n/app-locale-shared";
import { fetchUICatalog } from "@/lib/cache/ui-catalog";
import { categoryLabel, regionLabel, promotionTypeLabel, isPurchaseType } from "@/lib/i18n/app/catalog";

// 공개 캠페인 페이지 — 로그인 없이 볼 수 있는 공유·SEO용. 데이터는 get_public_campaign() (민감정보 제외).

type PublicCampaign = {
  id: string;
  title: string;
  business_name: string;
  thumbnail_url: string | null;
  status: "open" | "closed" | "completed";
  recruit_start: string;
  recruit_end: string;
  experience_start: string | null;
  experience_end: string | null;
  always_open: boolean;
  same_day_reservation: boolean;
  recruit_count: number;
  point_amount: number;
  industry_brief: string | null;
  /** 광고주가 답한 가이드 입력값 — 꼭 담을 것·피할 것·참고 링크 */
  guide?: { reference_url: string | null; must_include: string[]; avoid: string[] } | null;
  region: { name: string; flag: string } | null;
  category: { name: string; emoji: string } | null;
  promotion_type: string | null;
  channels: string[];
  missions: { channel: string; description: string }[];
  keywords: string[];
  offerings: { title: string; description: string | null; estimated_value: number | null }[];
  applicants: number;
  advertiser: { id: string; company_name: string; avatar_url: string | null; advertiser_kind: string | null; website: string | null } | null;
};

/**
 * 공개 캠페인 조회 — 캐시해 둔다.
 * (캐시하지 않으면 렌더가 매 요청 동적으로 판정돼 페이지가 CDN 에 올라가지 않는다)
 */
const getPublicCampaign = unstable_cache(
  async (id: string): Promise<PublicCampaign | null> => {
    const { data } = await getStaticSupabase().rpc("get_public_campaign", { p_id: id });
    return (data as PublicCampaign | null) ?? null;
  },
  ["public-campaign"],
  { revalidate: 300, tags: ["public-campaigns"] }
);

export async function fetchPublicCampaign(id: string): Promise<PublicCampaign | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return getPublicCampaign(id);
}

const fmtFor = (locale: Locale) => (iso: string) => new Date(iso).toLocaleDateString(locale === "ko" ? "ko-KR" : locale === "zh" ? "zh-CN" : "en-US", { timeZone: "Asia/Seoul", month: "long", day: "numeric" });

/** 데모(profiles.is_demo) 광고주 캠페인 — 링크로는 열리되 목록·검색엔진에는 노출하지 않는다 */
const isDemoAccount = unstable_cache(
  async (profileId: string): Promise<boolean> => {
    const { data } = await getStaticSupabase().rpc("is_demo_account", { p_profile: profileId });
    return data === true;
  },
  ["is-demo-account"],
  { revalidate: 3600 }
);

async function isDemoCampaign(advertiserId: string | undefined | null): Promise<boolean> {
  if (!advertiserId) return false;
  return isDemoAccount(advertiserId);
}

export async function buildPublicCampaignMetadata(id: string, locale: Locale, contentLang?: ExtraContentLang): Promise<Metadata> {
  const raw = await fetchPublicCampaign(id);
  const tr = raw ? (contentLang ? await getTranslationFor(raw.id, contentLang.code) : undefined) ?? (await getTranslationMap([raw.id], locale)).get(raw.id) : undefined;
  const c = raw ? translateCampaignView(raw, tr) : raw;
  const t = publicCampaignDict[locale];
  if (!c) return { title: locale === "ko" ? "캠페인을 찾을 수 없어요" : locale === "zh" ? "找不到该活动" : "Campaign not found", robots: { index: false } };
  const fmt = fmtFor(locale);
  // /en·/zh: 분야 이름은 공개 RPC 가 한국어로만 준다 — 본문과 같이 카탈로그로 바꿔 적는다(검색·공유 미리보기에 한국어가 섞이지 않게)
  let categoryName = c.category?.name ?? "";
  if (locale !== "ko" && categoryName) {
    const k = (await fetchUICatalog()).categories.find((x) => x.name === categoryName);
    if (k) categoryName = categoryLabel(k, locale);
  }
  const desc = t.metaDesc(c.business_name, categoryName, c.recruit_count, c.point_amount > 0 ? `${c.point_amount.toLocaleString()}P` : t.metaReward, c.channels.join("/"), c.always_open ? t.metaAlways : t.metaUntil(fmt(c.recruit_end)));
  const base = getSiteUrl();
  const url = contentLang ? `${base}/c/${c.id}/${contentLang.slug}` : `${base}${localePrefix(locale)}/c/${c.id}`;
  const have = new Set(await getTranslatedLocales(c.id));
  const extraAlternates = Object.fromEntries(EXTRA_CONTENT_LANGS.filter((l) => have.has(l.code)).map((l) => [l.code, `${base}/c/${c.id}/${l.slug}`]));
  return {
    title: locale === "ko" ? `${c.title} — ${t.metaSuffix}` : { absolute: `${c.title} — ${t.metaSuffix} · Luby AI` },
    description: desc,
    alternates: {
      canonical: url,
      languages: { "ko-KR": `${base}/c/${c.id}`, en: `${base}/en/c/${c.id}`, "zh-CN": `${base}/zh/c/${c.id}`, ...extraAlternates, "x-default": `${base}/c/${c.id}` },
    },
    robots: c.status === "open" && !(await isDemoCampaign(c.advertiser?.id)) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: c.title,
      description: desc,
      url,
      type: "article",
      siteName: SITE.name,
      images: [{ url: `${base}${withLang(`/api/og/campaign/${c.id}`, locale)}`, width: 1200, height: 630, alt: c.title }],
    },
    twitter: { card: "summary_large_image", title: c.title, description: desc, images: [`${base}${withLang(`/api/og/campaign/${c.id}`, locale)}`] },
  };
}

type RelatedCampaign = {
  id: string; title: string; business_name: string; thumbnail_url: string | null; point_amount: number; recruit_count: number;
  recruit_end: string; always_open: boolean; region: { name: string; flag: string } | null; category: { name: string; emoji: string } | null; channels: string[];
};

const fetchRelatedCampaigns = unstable_cache(
  async (id: string): Promise<RelatedCampaign[]> => {
    const { data } = await getStaticSupabase().rpc("list_related_public_campaigns", { p_id: id, p_limit: 3 });
    return (data as RelatedCampaign[] | null) ?? [];
  },
  ["public-campaign-related"],
  { revalidate: 300, tags: ["public-campaigns"] }
);

/**
 * contentLang: 본문만 번역해 보여주는 추가 언어(/c/<id>/ja 등). 화면 문구는 locale(en·zh) 사전을 빌려 쓴다.
 * 번역본이 아직 없으면 locale 번역본으로 보여준다.
 */
export async function PublicCampaignView({ id, locale, contentLang }: { id: string; locale: Locale; contentLang?: ExtraContentLang }) {
  const [raw, relatedRaw] = await Promise.all([fetchPublicCampaign(id), fetchRelatedCampaigns(id)]);
  if (!raw) notFound();
  // /en, /zh 는 AI 번역본(campaign_translations)으로 본문을 덮어쓴다 — 없으면 한국어 그대로
  const tmap = await getTranslationMap([raw.id, ...relatedRaw.map((r) => r.id)], locale);
  const [extraTr, translatedLocales] = await Promise.all([contentLang ? getTranslationFor(raw.id, contentLang.code) : undefined, getTranslatedLocales(raw.id)]);
  const c = translateCampaignView(raw, extraTr ?? tmap.get(raw.id));
  const related = translateCards(relatedRaw, tmap);
  // 본문 언어 선택 줄 — 번역본이 있는 언어만 (한국어 원문은 항상)
  const selfPath = contentLang ? `/c/${raw.id}/${contentLang.slug}` : `${localePrefix(locale)}/c/${raw.id}`;
  const langLinks = [
    { code: "ko", label: BASE_LANG_NATIVE.ko, href: `/c/${raw.id}` },
    ...(translatedLocales.includes("en") ? [{ code: "en", label: BASE_LANG_NATIVE.en, href: `/en/c/${raw.id}` }] : []),
    ...(translatedLocales.includes("zh") ? [{ code: "zh", label: BASE_LANG_NATIVE.zh, href: `/zh/c/${raw.id}` }] : []),
    ...EXTRA_CONTENT_LANGS.filter((l) => translatedLocales.includes(l.code)).map((l) => ({ code: l.code, label: l.native, href: `/c/${raw.id}/${l.slug}` })),
  ];
  const currentLang = contentLang && extraTr ? contentLang.code : locale;
  const t = publicCampaignDict[locale];
  const fmt = fmtFor(locale);
  const mustInclude = c.guide?.must_include ?? [];
  const avoid = c.guide?.avoid ?? [];
  const guideUrl = c.guide?.reference_url && /^https?:\/\//i.test(c.guide.reference_url) ? c.guide.reference_url : null;
  const pfx = localePrefix(locale);
  // /en·/zh: 지역·분야·진행 방식 이름은 공개 RPC 가 한국어로만 주므로 카탈로그(code/slug)로 라벨링 (2026-10-07)
  const catalog = locale === "ko" ? null : await fetchUICatalog();
  const regionName = (name: string | undefined) => { if (!name || !catalog) return name ?? ""; const r = catalog.regions.find((x) => x.name === name); return r ? regionLabel(r, locale) : name; };
  const categoryName = (name: string | undefined) => { if (!name || !catalog) return name ?? ""; const k = catalog.categories.find((x) => x.name === name); return k ? categoryLabel(k, locale) : name; };

  // 로그인 여부에 따라 달라지는 부분은 클라이언트에서 판단한다(서버에서 쿠키를 읽으면 CDN 캐시가 꺼짐)
  // 마감 시각이 지난 캠페인은 상태가 아직 open 이어도 마감으로 본다
  // (자동 마감 크론이 매시 정각에 돌아 최대 1시간 늦고, 디렉터리 RPC 도 같은 기준으로 거른다)
  const isOpen = c.status === "open" && (c.always_open || new Date(c.recruit_end).getTime() > Date.now());
  const daysLeft = Math.ceil((new Date(c.recruit_end).getTime() - Date.now()) / 864e5);
  const dashboardHref = `/dashboard/campaigns/${c.id}`;
  const loginHref = withLang(`/login?redirect=${encodeURIComponent(dashboardHref)}`, locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: c.title,
    description: c.industry_brief ?? `${c.business_name} 체험단 모집`,
    startDate: c.recruit_start,
    endDate: c.recruit_end,
    eventStatus: isOpen ? "https://schema.org/EventScheduled" : "https://schema.org/EventCancelled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    organizer: { "@type": "Organization", name: c.advertiser?.company_name ?? c.business_name },
    location: { "@type": "VirtualLocation", url: `${getSiteUrl()}/c/${c.id}` },
    image: c.thumbnail_url ?? `${getSiteUrl()}/og.png`,
    offers: { "@type": "Offer", price: 0, priceCurrency: "KRW", availability: isOpen ? "https://schema.org/InStock" : "https://schema.org/SoldOut", url: `${getSiteUrl()}/c/${c.id}` },
  };

  return (
    <main lang={contentLang && extraTr ? contentLang.code : locale === "zh" ? "zh-CN" : locale} className="lre-offset min-h-dvh bg-canvas">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ViewBeacon id={c.id} lang={locale} />
      <LreChrome
        locale={locale}
        langHrefs={{ ko: `/c/${c.id}`, en: `/en/c/${c.id}`, zh: `/zh/c/${c.id}` }}
        loginHref={loginHref}
        joinHref={withLang(`/signup?role=influencer&redirect=${encodeURIComponent(dashboardHref)}`, locale)}
        dashboardLabel={t.dashboard}
      />

      <div className="mx-auto w-full max-w-5xl px-5 py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Left: content */}
          <article>
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl bg-muted">
              {/* 썸네일 원본(최대 4.6MB PNG)을 그대로 내리면 모바일 LCP 13초 — next/image 로 AVIF·크기 최적화 (2026-10-06) */}
              <Image src={c.thumbnail_url ?? withLang(`/api/og/campaign/${c.id}`, locale)} alt={c.title} fill priority sizes="(min-width: 1024px) 620px, 100vw" className={`object-cover ${c.thumbnail_url ? "" : "object-left"}`} />
              <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium ${isOpen ? "bg-success-soft text-success" : "bg-muted text-muted-foreground"}`}>
                {isOpen ? (c.always_open ? t.statusAlways : daysLeft > 0 ? t.dLeft(daysLeft) : t.statusOpen) : c.status === "closed" ? t.statusClosed : t.statusCompleted}
              </span>
            </div>

            <div className="mt-6 text-[11px] uppercase tracking-wider text-muted-foreground">
              {c.region?.flag} {regionName(c.region?.name)} · {c.category?.emoji} {categoryName(c.category?.name)}{c.promotion_type ? ` · ${promotionTypeLabel({ name: c.promotion_type }, locale)}` : ""}
            </div>
            <h1 className="display-lre-title mt-2 break-keep">{c.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted-foreground">{c.business_name}</p>
              <CampaignShareButton basePath={selfPath} locale={locale} title={c.title} label={locale === "ko" ? "공유하기" : locale === "zh" ? "分享" : "Share"} />
            </div>
            {langLinks.length > 1 && (
              <nav aria-label={locale === "ko" ? "본문 언어" : locale === "zh" ? "正文语言" : "Content language"} className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <Globe className="size-3.5 text-muted-foreground" aria-hidden />
                {langLinks.map((l) =>
                  l.code === currentLang ? (
                    <span key={l.code} aria-current="true" className="rounded-full bg-foreground px-2.5 py-1 font-medium text-background">{l.label}</span>
                  ) : (
                    <Link key={l.code} href={l.href} hrefLang={l.code} className="rounded-full border border-border bg-background px-2.5 py-1 text-muted-foreground hover:bg-muted hover:text-foreground">{l.label}</Link>
                  )
                )}
              </nav>
            )}
            {c.industry_brief && <p className="mt-5 text-sm leading-relaxed lg:text-base">{c.industry_brief}</p>}

            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat icon={<Users className="size-4" />} label={t.recruit} value={t.people(c.recruit_count)} sub={t.applied(c.applicants)} />
              <Stat icon={<Coins className="size-4" />} label={t.points} value={c.point_amount > 0 ? `${c.point_amount.toLocaleString()}P` : "—"} sub={t.pointsSub} />
              <Stat icon={<Calendar className="size-4" />} label={t.period} value={c.always_open ? t.always : t.until(fmt(c.recruit_end))} sub={t.startsAt(fmt(c.recruit_start))} />
              <Stat icon={<MapPin className="size-4" />} label={t.channels} value={c.channels.slice(0, 2).join(" · ") || "—"} sub={c.channels.length > 2 ? t.more(c.channels.length - 2) : ""} />
            </div>

            {c.missions.length > 0 && (
              <section className="mt-10">
                <h2 className="text-lg font-semibold">{t.missions}</h2>
                <ul className="mt-3 space-y-2">
                  {c.missions.map((m, i) => (
                    <li key={i} className="rounded-2xl glass-card p-4">
                      <div className="text-xs font-semibold text-accent-ink">{m.channel}</div>
                      <p className="mt-1 text-sm leading-relaxed">{m.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(mustInclude.length > 0 || avoid.length > 0 || guideUrl) && (
              <section className="mt-10">
                <div className="grid gap-4 md:grid-cols-2">
                  {mustInclude.length > 0 && (
                    <div className="rounded-2xl glass-card p-4">
                      <h2 className="text-sm font-semibold">{t.mustInclude}</h2>
                      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                        {mustInclude.map((x) => (
                          <li key={x} className="flex gap-2">
                            <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent" />
                            {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {avoid.length > 0 && (
                    <div className="rounded-2xl glass-card p-4">
                      <h2 className="text-sm font-semibold">{t.avoid}</h2>
                      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                        {avoid.map((x) => (
                          <li key={x} className="flex gap-2">
                            <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-foreground/40" />
                            {x}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                {guideUrl && (
                  <p className="mt-3 text-sm">
                    <a href={guideUrl} target="_blank" rel="noopener noreferrer nofollow" className="font-medium underline underline-offset-4">
                      {t.referenceLink} ↗
                    </a>
                  </p>
                )}
              </section>
            )}

            {c.offerings.length > 0 && (
              <section className="mt-10">
                <h2 className="text-lg font-semibold">{t.offerings}</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {c.offerings.map((o, i) => (
                    <li key={i} className="flex items-start gap-3 rounded-2xl glass-card p-4">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                      <div>
                        <div className="text-sm font-medium">{o.title}</div>
                        {o.description && <div className="mt-0.5 text-xs text-muted-foreground">{o.description}</div>}
                        {o.estimated_value ? <div className="mt-1 text-xs text-muted-foreground">{t.worth(o.estimated_value.toLocaleString())}</div> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {c.keywords.length > 0 && (
              <section className="mt-10">
                <h2 className="flex items-center gap-2 text-lg font-semibold"><Tag className="size-4" /> {t.keywords}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {c.keywords.map((k) => (
                    <span key={k} className="rounded-full bg-muted px-3 py-1 text-xs">#{k}</span>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Right: CTA + advertiser */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-3xl border border-accent/30 bg-accent-soft/40 p-6">
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{t.applyBox}</div>
              {(() => {
                // 영문·중문: 해외 크리에이터는 포인트 출금이 한국 계좌로만 가능 — 무료 체험 가치를 앞세운다(2026-10-12 사장님 결정)
                // 구매형은 크리에이터가 직접 구매하는 방식이라 '무료 체험'이 아니다 — 포인트를 그대로 보여 준다(2026-12-22)
                const offerValue = c.offerings.reduce((sum, o) => sum + (o.estimated_value ?? 0), 0);
                if (locale !== "ko" && offerValue >= 1000 && !isPurchaseType(c.promotion_type)) {
                  return (
                    <>
                      <div className="display mt-2 text-2xl font-semibold">{t.freeWorth(offerValue.toLocaleString())}</div>
                      {c.point_amount > 0 && <p className="mt-1 text-xs font-medium text-accent-ink">{t.pointsPlus(c.point_amount.toLocaleString())}</p>}
                    </>
                  );
                }
                return <div className="display mt-2 text-2xl font-semibold">{c.point_amount > 0 ? `${c.point_amount.toLocaleString()}P` : t.benefit}</div>;
              })()}
              <p className="mt-1 text-xs text-muted-foreground">
                {isOpen ? (c.always_open ? t.statusAlways : daysLeft > 0 ? t.daysToClose(daysLeft) : t.closesToday) : t.ended}
              </p>
              {isOpen ? (
                <CampaignCta
                  dashboardHref={dashboardHref}
                  loginHref={loginHref}
                  showHint
                  labels={{ signup: t.ctaSignup, apply: t.ctaApply, dashboard: t.ctaDashboard, haveAccount: t.haveAccount, login: t.login }}
                  locale={locale}
                />
              ) : (
                <Link href={withLang("/signup?role=influencer", locale)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-background px-5 py-3 text-sm font-medium hover:bg-muted">
                  {t.ctaOthers} <ArrowRight className="size-4" />
                </Link>
              )}
              <ul className="mt-5 space-y-1.5 text-xs text-muted-foreground">
                {t.bullets.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
            </div>

            {c.advertiser && (
              <div className="mt-4 rounded-3xl glass-card p-5">
                <div className="flex items-center gap-3">
                  {c.advertiser.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.advertiser.avatar_url} alt={c.advertiser.company_name} className="size-11 rounded-2xl object-cover" />
                  ) : (
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-foreground text-background"><Building2 className="size-5" /></div>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{c.advertiser.company_name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {c.advertiser.advertiser_kind === "agency" ? t.kindAgency : t.kindBrand} · {t.verified}
                    </div>
                  </div>
                </div>
                {c.advertiser.website && (
                  <a href={c.advertiser.website.startsWith("http") ? c.advertiser.website : `https://${c.advertiser.website}`} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                    <Globe className="size-3.5" /> {t.website}
                  </a>
                )}
              </div>
            )}

            <p className="mt-4 px-1 text-[11px] leading-relaxed text-muted-foreground">
              {t.disclaimer}
            </p>
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto w-full max-w-5xl px-5 py-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="display text-xl font-semibold tracking-tight">{t.relatedTitle}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t.relatedSub}</p>
              </div>
              <Link href={`${pfx}/c`} className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
                {t.relatedAll} <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {related.map((r) => {
                const d = Math.ceil((new Date(r.recruit_end).getTime() - Date.now()) / 864e5);
                return (
                  <Link key={r.id} href={`${pfx}/c/${r.id}?src=dir`} className="group flex flex-col overflow-hidden rounded-3xl glass-card transition-transform hover:-translate-y-0.5">
                    <div className="relative aspect-[16/9] w-full bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <Image src={r.thumbnail_url ?? withLang(`/api/og/campaign/${r.id}`, locale)} alt={r.title} fill sizes="(min-width: 1024px) 300px, 100vw" className={`object-cover ${r.thumbnail_url ? "" : "object-left"}`} />
                      {!r.always_open && d > 0 && d <= 7 && (
                        <span className="absolute right-2 top-2 rounded-full bg-accent-strong px-2 py-0.5 text-[10px] font-semibold text-white">{t.closesIn(d)}</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        {r.region?.flag} {regionName(r.region?.name)} · {r.category?.emoji} {categoryName(r.category?.name)}
                      </div>
                      <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold break-keep group-hover:underline underline-offset-2">{r.title}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">{r.business_name}</p>
                      <div className="mt-auto flex items-center gap-3 pt-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><Users className="size-3.5" />{r.recruit_count}</span>
                        <span>{r.always_open ? t.metaAlways : t.until(fmt(r.recruit_end))}</span>
                        {r.point_amount > 0 && <span className="ml-auto inline-flex items-center gap-1 font-semibold text-accent-ink"><Coins className="size-3.5" />{r.point_amount.toLocaleString()}P</span>}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <LreChromeFooter locale={locale} />
    </main>
  );
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl glass-card p-4">
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">{icon} {label}</div>
      <div className="mt-2 text-base font-semibold">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
}
