-- 선정이 밀린 응모 — 광고주가 선정 기한을 넘기도록 답하지 않은 응모를 운영자가 볼 수 있게 한다.
-- 배경(2026-12-22): 광고주에게는 선정 독려(nudge_select_applicants)가 7일마다 가지만, 광고주가 끝내 답하지 않으면
--   운영자 화면 어디에도 나타나지 않았다. 실제 크리에이터 응모 7건이 54~122일째 대기 중이었다.
-- 기준: 응모일(상시 모집) 또는 응모일·모집 마감일 중 늦은 날(기간 모집)부터 p_min_days(기본 7일)이 지난 '대기' 응모.
--   데모 광고주·데모 크리에이터는 뺀다. 캠페인 상태는 open·closed 만 본다.

-- 내부용(운영자 확인 없음) — 일일 요약과 아래 RPC 가 함께 쓴다. 클라이언트 역할에는 실행 권한을 주지 않는다.
create or replace function public.waiting_applications(p_min_days integer default 7)
returns table(
  campaign_id uuid, title text, status text, always_open boolean,
  advertiser_id uuid, advertiser_name text, advertiser_last_sign_in_at timestamptz,
  waiting integer, oldest_wait_days integer, oldest_applied_at timestamptz
)
language sql stable security definer set search_path to 'public'
as $$
  select c.id, c.title, c.status::text, c.always_open,
         c.advertiser_id,
         coalesce(nullif(btrim(ad.company_name), ''), pa.name) as advertiser_name,
         u.last_sign_in_at,
         count(*)::int as waiting,
         floor(extract(epoch from now() - min(w.wait_from)) / 86400)::int as oldest_wait_days,
         min(a.created_at) as oldest_applied_at
  from public.applications a
  join public.campaigns c on c.id = a.campaign_id
  join public.profiles pa on pa.id = c.advertiser_id
  join auth.users u on u.id = pa.id
  left join public.advertisers ad on ad.profile_id = pa.id
  join public.profiles pi on pi.id = a.influencer_id
  cross join lateral (
    select case when c.always_open then a.created_at else greatest(a.created_at, c.recruit_end) end as wait_from
  ) w
  where a.status = 'pending'
    and c.status in ('open', 'closed')
    and not public.is_demo_email(pa.email)
    and not public.is_demo_email(pi.email)
    and w.wait_from < now() - make_interval(days => greatest(coalesce(p_min_days, 7), 1))
  group by c.id, pa.id, ad.company_name, u.last_sign_in_at
  order by min(w.wait_from) asc;
$$;
revoke all on function public.waiting_applications(integer) from public, anon, authenticated;
grant execute on function public.waiting_applications(integer) to service_role;

-- 운영자 홈용 — 운영자가 아니면 빈 결과.
create or replace function public.operator_waiting_applications(p_min_days integer default 7)
returns table(
  campaign_id uuid, title text, status text, always_open boolean,
  advertiser_id uuid, advertiser_name text, advertiser_last_sign_in_at timestamptz,
  waiting integer, oldest_wait_days integer, oldest_applied_at timestamptz
)
language sql stable security definer set search_path to 'public'
as $$
  select * from public.waiting_applications(p_min_days) where public.is_operator();
$$;
revoke all on function public.operator_waiting_applications(integer) from public, anon;
grant execute on function public.operator_waiting_applications(integer) to authenticated, service_role;

-- 운영자 일일 요약(send_engagement_reminders 의 H 규칙)에 두 가지를 반영한다.
--   1) '(선정 지연 응모 N건)' 안내 추가 — 괄호 안내라 요약 발송 여부(승인·검수·정산 대기 합계 > 0)는 그대로다.
--   2) '(광고주 검수 대기 콘텐츠 N건)' 이 데모 광고주의 제출물까지 세던 것을 실제 광고주 것만 세게 고친다.
-- 함수 전체를 다시 적지 않고 현재 정의에서 해당 줄만 바꾼다(다른 규칙을 건드리지 않게). 되돌리려면 아래 치환을 반대로 하면 된다.
do $do$
declare
  v_def text;
  v_old1 constant text := $s$case when d.ps > 0 then '(광고주 검수 대기 콘텐츠 ' || d.ps || '건)' end,$s$;
  v_new1 constant text := $s$case when d.ps > 0 then '(광고주 검수 대기 콘텐츠 ' || d.ps || '건)' end,
           case when d.pa > 0 then '(선정 지연 응모 ' || d.pa || '건)' end,$s$;
  v_old2 constant text := $s$(select count(*) from public.submissions x where x.status = 'submitted' and x.submitted_at < now() - interval '2 days') as ps$s$;
  v_new2 constant text := $s$(select count(*) from public.submissions x
         join public.applications xa on xa.id = x.application_id
         join public.campaigns xc on xc.id = xa.campaign_id
         join public.profiles xp on xp.id = xc.advertiser_id
        where x.status = 'submitted' and x.submitted_at < now() - interval '2 days'
          and not public.is_demo_email(xp.email)) as ps,
      (select coalesce(sum(w.waiting), 0)::int from public.waiting_applications(7) w) as pa$s$;
begin
  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'send_engagement_reminders';
  if v_def is null then raise exception 'send_engagement_reminders not found'; end if;
  if position('d.pa > 0' in v_def) > 0 then
    raise notice 'send_engagement_reminders already patched — skipped';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_old1, ''))) / length(v_old1) <> 1
     or (length(v_def) - length(replace(v_def, v_old2, ''))) / length(v_old2) <> 1 then
    raise exception 'send_engagement_reminders: expected lines not found exactly once — definition changed, patch by hand';
  end if;
  v_def := replace(replace(v_def, v_old1, v_new1), v_old2, v_new2);
  execute v_def;
end
$do$;
