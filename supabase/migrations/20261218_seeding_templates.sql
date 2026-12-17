-- 시딩 보드에서 새로 만든 멘트 [{id, step, kind, when, hint, wait, text}]
alter table public.seeding_boards add column templates jsonb not null default '[]'::jsonb;
