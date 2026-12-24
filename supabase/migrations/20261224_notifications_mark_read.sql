-- 알림 읽음 처리 (2026-12-24)
-- 지금까지는 알림 페이지의 '모두 읽음' 버튼만 read_at 을 채웠다. 그래서 알림을 눌러 이동하거나
-- 해당 화면에서 일을 처리해도 안 읽음으로 남아 벨 숫자가 계속 쌓였다(12월 발송 523건 중 읽음 0건).
-- 본인 알림만, 아래 셋 중 하나로 읽음 처리한다. 반환값은 읽음 처리된 건수.
--   p_id            알림 한 건 (목록·토스트에서 눌렀을 때)
--   p_type + p_link 같은 안내 묶음 (반복 알림을 한 줄로 묶어 보여 줄 때)
--   p_path          지금 연 화면을 가리키는 알림 전부 (링크의 ?쿼리·#해시는 떼고 비교)
create or replace function public.mark_notifications_read(
  p_path text default null,
  p_id uuid default null,
  p_type text default null,
  p_link text default null
) returns integer
language sql
security invoker
set search_path = ''
as $$
  with done as (
    update public.notifications n
       set read_at = now()
     where n.user_id = (select auth.uid())
       and n.read_at is null
       and (
         (p_id is not null and n.id = p_id)
         or (p_type is not null and n.type = p_type and n.link is not distinct from p_link)
         or (coalesce(p_path, '') <> '' and split_part(split_part(n.link, '#', 1), '?', 1) = p_path)
       )
    returning 1
  )
  select count(*)::integer from done;
$$;

comment on function public.mark_notifications_read(text, uuid, text, text) is
  '본인 알림 읽음 처리 — 한 건(p_id), 같은 안내 묶음(p_type+p_link), 지금 연 화면을 가리키는 알림(p_path). 읽음 처리된 건수를 돌려준다.';

revoke all on function public.mark_notifications_read(text, uuid, text, text) from public, anon;
grant execute on function public.mark_notifications_read(text, uuid, text, text) to authenticated, service_role;
