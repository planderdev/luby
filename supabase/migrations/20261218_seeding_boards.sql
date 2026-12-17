-- 시딩 관리 — 제안부터 정산까지 크리에이터와의 연락을 운영자가 기록하고, 광고주는 공유 링크(/r/<token>)로 현황만 본다.
-- 원장(seeding_*)은 운영자만 읽고 쓴다. 공개는 get_seeding_status 가 고른 항목뿐이다(단가·연락처·메모·문안 제외).
create table public.seeding_boards (
  id uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 1 and 120),
  business_name text not null default '',
  is_public boolean not null default false,
  common jsonb not null default '{}'::jsonb,
  copies jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index seeding_boards_owner_id_idx on public.seeding_boards(owner_id);

create table public.seeding_accounts (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.seeding_boards(id) on delete cascade,
  handle text not null check (handle ~ '^[a-z0-9._]{1,30}$'),
  name text not null check (char_length(name) between 1 and 80),
  call_name text not null default '',
  is_paid boolean not null default false,
  followers integer check (followers >= 0),
  category text not null default '',
  contact text not null default '',
  price text not null default '',
  care text not null default '',
  offer_text text not null default '',
  step smallint not null default 0 check (step between 0 and 7),
  hold text check (hold in ('보류', '거절')),
  sent jsonb not null default '{}'::jsonb,
  checks jsonb not null default '{}'::jsonb,
  next_contact date,
  fee text not null default '',
  post_date date,
  ship_date date,
  tracking text not null default '',
  link_url text not null default '',
  post_url text not null default '',
  memo text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (board_id, handle)
);

create trigger trg_seeding_boards_updated_at before update on public.seeding_boards for each row execute function public.set_updated_at();
create trigger trg_seeding_accounts_updated_at before update on public.seeding_accounts for each row execute function public.set_updated_at();

alter table public.seeding_boards enable row level security;
alter table public.seeding_accounts enable row level security;
revoke all on public.seeding_boards, public.seeding_accounts from anon;
create policy seeding_boards_operator_all on public.seeding_boards for all to authenticated
  using ((select public.is_operator())) with check ((select public.is_operator()));
create policy seeding_accounts_operator_all on public.seeding_accounts for all to authenticated
  using ((select public.is_operator())) with check ((select public.is_operator()));

-- 공유 화면용. 여기 없는 열은 광고주에게 나가지 않는다.
create function public.get_seeding_status(p_token uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'title', b.title,
    'business_name', b.business_name,
    'updated_at', greatest(b.updated_at, (select max(a.updated_at) from seeding_accounts a where a.board_id = b.id)),
    'hold_count', (select count(*) from seeding_accounts a where a.board_id = b.id and a.hold is not null),
    'accounts', coalesce((
      select json_agg(json_build_object(
        'handle', a.handle, 'name', a.name, 'is_paid', a.is_paid, 'followers', a.followers,
        'step', a.step, 'contacted', a.step > 0 or a.sent <> '{}'::jsonb,
        'post_date', a.post_date,
        'post_url', case when a.post_url ~ '^https://' then a.post_url end
      ) order by a.step desc, a.post_date nulls last, a.created_at, a.handle)
      from seeding_accounts a where a.board_id = b.id and a.hold is null
    ), '[]'::json)
  )
  from seeding_boards b where b.token = p_token and b.is_public;
$$;
revoke execute on function public.get_seeding_status(uuid) from public;
grant execute on function public.get_seeding_status(uuid) to anon, authenticated, service_role;
