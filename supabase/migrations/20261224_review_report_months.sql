-- 결과 보고서 월별 운영 지표 (2026-12-24)
--
-- 왜: 클라이언트가 "채널(샤오홍슈·따중디엔핑)별 월별 보고서"를 매월 같은 양식으로 요청했다.
--   게시물 수치(노출·조회·좋아요·댓글·저장·공유)는 게시일로 월별 집계가 되지만,
--   광고비·체험단 방문 횟수·매장 클릭·예약은 게시물이 아니라 '그 달·그 채널'에 붙는 값이라 적을 곳이 없었다.
--   (review_reports 의 ad_spend·store_clicks·bookings 는 보고서 전체에 값 하나뿐)
--
-- 모양: 한 줄 = (보고서, 월, 채널). channel '' 은 채널 구분 없이 그 달 전체.
-- 원칙: 값이 없으면 NULL = "미측정", 0 과 구분한다. 네 값이 모두 비어 있는 줄은 만들지 않는다.
--
-- 추가만 하는 변경이라 코드 배포 전에 적용해도 된다(이전 코드는 새 표와 'months' 키를 읽지 않는다).

create table if not exists public.review_report_months (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.review_reports(id) on delete cascade,
  month date not null,
  channel text not null default '',
  ad_spend bigint,
  visits integer,
  store_clicks integer,
  bookings integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint review_report_months_month_first
    check (extract(day from month) = 1 and month between date '2000-01-01' and date '2100-12-01'),
  constraint review_report_months_channel_len check (char_length(channel) <= 40),
  constraint review_report_months_range check (
    (ad_spend is null or ad_spend between 0 and 100000000000)
    and (visits is null or visits between 0 and 2000000000)
    and (store_clicks is null or store_clicks between 0 and 2000000000)
    and (bookings is null or bookings between 0 and 2000000000)
  ),
  constraint review_report_months_some_value
    check (ad_spend is not null or visits is not null or store_clicks is not null or bookings is not null),
  constraint review_report_months_report_month_channel_key unique (report_id, month, channel)
);

comment on table public.review_report_months is '결과 보고서의 월별 운영 지표 — (보고서, 월, 채널)마다 광고비·방문·매장 클릭·예약. NULL = 미측정';
comment on column public.review_report_months.month is '그 달의 1일';
comment on column public.review_report_months.channel is '채널 키(xiaohongshu·dianping…). 빈 문자열 = 채널 구분 없이 그 달 전체';
comment on column public.review_report_months.ad_spend is '광고비(원, 고객 계약 금액). NULL = 미측정';
comment on column public.review_report_months.visits is '체험단 방문 횟수. NULL = 미측정';
comment on column public.review_report_months.store_clicks is '매장 클릭 수(플랫폼 매장 통계). NULL = 미측정';
comment on column public.review_report_months.bookings is '예약 수(플랫폼 매장 통계). NULL = 미측정';

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_review_report_months_updated_at') then
    create trigger trg_review_report_months_updated_at
      before update on public.review_report_months
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- 권한: 게시물 행(review_report_rows)과 같은 기준 — 보고서 소유자 또는 운영자만. 공개 조회는 RPC 로만.
alter table public.review_report_months enable row level security;
revoke all on public.review_report_months from anon, authenticated, public;
grant select, insert, update, delete on public.review_report_months to authenticated;
grant all on public.review_report_months to service_role;

do $$
begin
  if not exists (select 1 from pg_policy where polname = 'review_report_months_all') then
    create policy review_report_months_all on public.review_report_months
      for all to authenticated
      using (exists (
        select 1 from public.review_reports r
        where r.id = review_report_months.report_id and (r.owner_id = (select auth.uid()) or public.is_operator())
      ))
      with check (exists (
        select 1 from public.review_reports r
        where r.id = review_report_months.report_id and (r.owner_id = (select auth.uid()) or public.is_operator())
      ));
  end if;
end $$;

-- 공개 보고서 RPC — 'months' 를 함께 내려준다. 나머지 본문·권한은 그대로(create or replace 는 grant 를 유지한다).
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
    'months', coalesce((
      select json_agg(json_build_object(
        'month', to_char(m.month, 'YYYY-MM'), 'channel', m.channel,
        'ad_spend', m.ad_spend, 'visits', m.visits, 'store_clicks', m.store_clicks, 'bookings', m.bookings
      ) order by m.month, m.channel)
      from review_report_months m where m.report_id = r.id
    ), '[]'::json),
    'generated_at', now()
  )
  from review_reports r
  join profiles p on p.id = r.owner_id
  left join advertisers a on a.profile_id = r.owner_id
  where r.token = p_token and r.is_public;
$function$;
