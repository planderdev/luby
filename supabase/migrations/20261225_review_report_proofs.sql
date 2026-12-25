-- 결과 보고서 증빙 자료 — 플랫폼 통계 화면 캡처 첨부 (2026-12-25)
--
-- 왜: 클라이언트가 월별 성과 보고서에 "실제 플랫폼 통계 자료도 함께 첨부"해 달라고 요청했다.
--   보고서의 수치는 운영자가 옮겨 적은 값이라, 그 값의 출처(샤오홍슈·따중디엔핑 통계 화면)를 같은 보고서에서 보여 줄 곳이 필요하다.
--
-- 모양: 한 줄 = 캡처 한 장. 파일은 비공개 버킷 report-proofs/{보고서 id}/{uuid}.{확장자} 에 둔다.
--   설명(caption)·채널·달은 선택. channel '' = 채널 구분 없음, month NULL = 달 구분 없음.
-- 공개: 버킷은 비공개다. 공유 링크(/r/<token>)를 가진 사람만, 그리고 보고서 열람이 켜져 있을 때만
--   /r/<token>/proof/<id> 가 서버에서 파일을 읽어 내려준다(get_review_report_proof 가 경로를 확인).
--
-- 추가만 하는 변경이라 코드 배포 전에 적용해도 된다(이전 코드는 새 표·버킷과 'proofs' 키를 읽지 않는다).

create table if not exists public.review_report_proofs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.review_reports(id) on delete cascade,
  path text not null,
  caption text not null default '',
  channel text not null default '',
  month date,
  width integer,
  height integer,
  bytes integer,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint review_report_proofs_path_key unique (path),
  -- 경로는 반드시 그 보고서의 폴더 안: {report_id}/{uuid}.{webp|jpg|jpeg|png}
  constraint review_report_proofs_path_shape check (
    path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](webp|jpg|jpeg|png)$'
    and left(path, 36) = report_id::text
  ),
  constraint review_report_proofs_caption_len check (char_length(caption) <= 200),
  constraint review_report_proofs_channel_len check (char_length(channel) <= 40),
  constraint review_report_proofs_month_first
    check (month is null or (extract(day from month) = 1 and month between date '2000-01-01' and date '2100-12-01')),
  constraint review_report_proofs_size check (
    (width is null or width between 1 and 20000)
    and (height is null or height between 1 and 20000)
    and (bytes is null or bytes between 1 and 4194304)
  )
);

create index if not exists review_report_proofs_report_idx on public.review_report_proofs (report_id);

comment on table public.review_report_proofs is '결과 보고서의 증빙 자료 — 플랫폼 통계 화면 캡처. 파일은 비공개 버킷 report-proofs';
comment on column public.review_report_proofs.path is '버킷 report-proofs 안의 경로: {report_id}/{uuid}.{확장자}';
comment on column public.review_report_proofs.caption is '캡처 설명(선택)';
comment on column public.review_report_proofs.channel is '채널 키(xiaohongshu·dianping…). 빈 문자열 = 채널 구분 없음';
comment on column public.review_report_proofs.month is '그 달의 1일. NULL = 달 구분 없음';

do $$
begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_review_report_proofs_updated_at') then
    create trigger trg_review_report_proofs_updated_at
      before update on public.review_report_proofs
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- 권한: 게시물 행·월별 지표와 같은 기준 — 보고서 소유자 또는 운영자만. 공개 조회는 RPC 로만.
alter table public.review_report_proofs enable row level security;
revoke all on public.review_report_proofs from anon, authenticated, public;
grant select, insert, update, delete on public.review_report_proofs to authenticated;
grant all on public.review_report_proofs to service_role;

do $$
begin
  if not exists (select 1 from pg_policy where polname = 'review_report_proofs_all') then
    create policy review_report_proofs_all on public.review_report_proofs
      for all to authenticated
      using (exists (
        select 1 from public.review_reports r
        where r.id = review_report_proofs.report_id and (r.owner_id = (select auth.uid()) or public.is_operator())
      ))
      with check (exists (
        select 1 from public.review_reports r
        where r.id = review_report_proofs.report_id and (r.owner_id = (select auth.uid()) or public.is_operator())
      ));
  end if;
end $$;

-- 비공개 버킷 — 4MB, 이미지 세 형식만(SVG·GIF 없음). 공개 주소가 없다.
-- 4MB: 공유 페이지의 이미지 주소가 서버 함수로 파일을 내려주는데 그 응답 한도가 4.5MB 다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-proofs', 'report-proofs', false, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 파일 권한: 첫 폴더 이름이 '내가 소유한 보고서의 id'이거나 운영자일 때만 올리기·보기·지우기. 덮어쓰기(update)는 없다.
do $$
declare
  cond text := $c$(bucket_id = 'report-proofs' and exists (
    select 1 from public.review_reports r
    where r.id::text = (storage.foldername(objects.name))[1] and (r.owner_id = (select auth.uid()) or public.is_operator())
  ))$c$;
begin
  if not exists (select 1 from pg_policy where polname = 'Report proofs read (owner or operator)' and polrelid = 'storage.objects'::regclass) then
    execute 'create policy "Report proofs read (owner or operator)" on storage.objects for select to authenticated using ' || cond;
  end if;
  if not exists (select 1 from pg_policy where polname = 'Report proofs upload (owner or operator)' and polrelid = 'storage.objects'::regclass) then
    execute 'create policy "Report proofs upload (owner or operator)" on storage.objects for insert to authenticated with check ' || cond;
  end if;
  if not exists (select 1 from pg_policy where polname = 'Report proofs remove (owner or operator)' and polrelid = 'storage.objects'::regclass) then
    execute 'create policy "Report proofs remove (owner or operator)" on storage.objects for delete to authenticated using ' || cond;
  end if;
end $$;

-- 공유 링크용 — 토큰이 맞고 열람이 켜진 보고서의 캡처일 때만 파일 경로를 돌려준다(없으면 NULL).
-- 경로만으로는 파일을 열 수 없다(버킷 비공개). 서버가 이 경로로 파일을 읽어 내려준다.
create or replace function public.get_review_report_proof(p_token uuid, p_id uuid)
returns text
language sql
stable security definer
set search_path to 'public'
as $function$
  select f.path
  from review_report_proofs f
  join review_reports r on r.id = f.report_id
  where r.token = p_token and r.is_public and f.id = p_id;
$function$;

revoke all on function public.get_review_report_proof(uuid, uuid) from public;
grant execute on function public.get_review_report_proof(uuid, uuid) to anon, authenticated, service_role;

-- 공개 보고서 RPC — 'proofs' 를 함께 내려준다(파일 경로는 넣지 않는다). 나머지 본문·권한은 그대로.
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
    'proofs', coalesce((
      select json_agg(json_build_object(
        'id', f.id, 'caption', f.caption, 'channel', f.channel,
        'month', to_char(f.month, 'YYYY-MM'), 'width', f.width, 'height', f.height
      ) order by f.month nulls last, f.channel, f.created_at, f.id)
      from review_report_proofs f where f.report_id = r.id
    ), '[]'::json),
    'generated_at', now()
  )
  from review_reports r
  join profiles p on p.id = r.owner_id
  left join advertisers a on a.profile_id = r.owner_id
  where r.token = p_token and r.is_public;
$function$;
