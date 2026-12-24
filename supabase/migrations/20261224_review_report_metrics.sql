-- 결과 보고서 성과 지표 확장 (2026-12-24)
--
-- 왜: 결과 보고서가 "몇 건 올렸다"만 보여줘서 성과를 수치로 읽기 어려웠다.
--   게시물마다 노출·저장·공유를, 보고서마다 광고비·매장 클릭·예약을 적을 수 있게 해
--   보고서 화면이 월별 추이·채널 비교·지표 측정 범위·광고비 효율을 그릴 수 있게 한다.
--
-- 원칙: 값이 없으면 NULL = "미측정". 0 과 구분한다(0 은 확인했는데 0 이었다는 뜻).
--   그래서 새 열은 모두 NULL 허용이고 기본값을 두지 않는다.
--
-- 추가만 하는 변경이라 코드 배포 전에 적용해도 된다(이전 코드는 새 키를 읽지 않는다).

alter table public.review_report_rows
  add column if not exists impressions integer,
  add column if not exists saves integer,
  add column if not exists shares integer;

alter table public.review_reports
  add column if not exists ad_spend bigint,
  add column if not exists store_clicks integer,
  add column if not exists bookings integer;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'review_report_rows_metrics_nonneg') then
    alter table public.review_report_rows
      add constraint review_report_rows_metrics_nonneg
      check (coalesce(impressions, 0) >= 0 and coalesce(saves, 0) >= 0 and coalesce(shares, 0) >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'review_reports_outcome_range') then
    alter table public.review_reports
      add constraint review_reports_outcome_range
      check (
        (ad_spend is null or ad_spend between 0 and 100000000000)
        and (store_clicks is null or store_clicks between 0 and 2000000000)
        and (bookings is null or bookings between 0 and 2000000000)
      );
  end if;
end $$;

comment on column public.review_report_rows.impressions is '노출 수. NULL = 미측정';
comment on column public.review_report_rows.saves is '저장(收藏) 수. NULL = 미측정';
comment on column public.review_report_rows.shares is '공유 수. NULL = 미측정';
comment on column public.review_reports.ad_spend is '광고비(원, 고객 계약 금액). NULL = 미입력 — 광고비 효율 카드를 숨긴다';
comment on column public.review_reports.store_clicks is '매장 클릭 수(플랫폼 매장 통계). NULL = 미측정';
comment on column public.review_reports.bookings is '예약 수(플랫폼 매장 통계). NULL = 미측정';

-- 공개 보고서 RPC — 새 열을 함께 내려준다. 나머지 본문·권한은 그대로(create or replace 는 grant 를 유지한다).
create or replace function public.get_review_report(p_token uuid)
returns json
language sql
stable security definer
set search_path to 'public'
as $function$
  select json_build_object(
    'report', json_build_object(
      'id', r.id, 'title', r.title, 'business_name', r.business_name,
      'period_start', r.period_start, 'period_end', r.period_end,
      'recruit_count', r.recruit_count, 'memo', r.memo,
      'ad_spend', r.ad_spend, 'store_clicks', r.store_clicks, 'bookings', r.bookings,
      'created_at', r.created_at, 'updated_at', r.updated_at
    ),
    'author', json_build_object(
      'kind', p.role,
      'name', case when p.role = 'advertiser' then coalesce(nullif(a.company_name, ''), p.name, '광고주') else '루비AI 운영팀' end,
      'advertiser_kind', a.advertiser_kind
    ),
    'campaign', (
      select json_build_object(
        'id', c.id, 'title', c.title, 'status', c.status, 'thumbnail_url', c.thumbnail_url,
        'region', rg.name, 'region_flag', rg.flag, 'category', ct.name, 'category_emoji', ct.emoji,
        'is_public', c.status in ('open', 'closed', 'completed')
      )
      from campaigns c
      left join regions rg on rg.id = c.region_id
      left join categories ct on ct.id = c.category_id
      where c.id = r.campaign_id
    ),
    'rows', coalesce((
      select json_agg(json_build_object(
        'id', x.id, 'seq', x.seq, 'channel', x.channel, 'creator_name', x.creator_name, 'creator_url', x.creator_url,
        'post_url', x.post_url, 'posted_at', x.posted_at, 'followers', x.followers, 'likes', x.likes,
        'comments', x.comments, 'views', x.views,
        'impressions', x.impressions, 'saves', x.saves, 'shares', x.shares,
        'note', x.note, 'country', x.country
      ) order by x.seq)
      from review_report_rows x where x.report_id = r.id
    ), '[]'::json),
    'totals', (
      select json_build_object(
        'posts', count(*),
        'creators', count(distinct coalesce(nullif(x.creator_url, ''), nullif(x.creator_name, ''), x.id::text)),
        'followers', coalesce((
          select sum(z.mf) from (
            select max(followers) mf from review_report_rows
            where report_id = r.id
            group by coalesce(nullif(creator_url, ''), nullif(creator_name, ''), id::text)
          ) z
        ), 0),
        'likes', coalesce(sum(x.likes), 0),
        'comments', coalesce(sum(x.comments), 0),
        'views', coalesce(sum(x.views), 0),
        'by_channel', coalesce((
          select json_agg(json_build_object('channel', y.channel, 'posts', y.n, 'followers', y.f, 'likes', y.l) order by y.n desc, y.channel)
          from (
            select channel, count(*) n, coalesce(sum(followers), 0) f, coalesce(sum(likes), 0) l
            from review_report_rows where report_id = r.id group by channel
          ) y
        ), '[]'::json),
        'by_country', coalesce((
          select json_agg(json_build_object('country', y.country, 'posts', y.n, 'creators', y.cr, 'followers', y.f) order by y.cr desc, y.n desc, y.country)
          from (
            select w.country, sum(w.n) n, count(*) cr, coalesce(sum(w.mf), 0) f
            from (
              select country, coalesce(nullif(creator_url, ''), nullif(creator_name, ''), id::text) ck, count(*) n, max(followers) mf
              from review_report_rows
              where report_id = r.id and country is not null and country <> ''
              group by country, ck
            ) w
            group by w.country
          ) y
        ), '[]'::json)
      )
      from review_report_rows x where x.report_id = r.id
    ),
    'generated_at', now()
  )
  from review_reports r
  join profiles p on p.id = r.owner_id
  left join advertisers a on a.profile_id = r.owner_id
  where r.token = p_token and r.is_public;
$function$;
