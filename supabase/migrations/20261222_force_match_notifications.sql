-- 운영자 강제 배정·선정 안내 알림 바로잡기 (2026-12-22)
-- 1) 강제 배정(operator_force_match)은 응모를 처음부터 'selected' 로 만든다. 그런데 응모 생성 트리거가 상태를 보지 않아
--    광고주에게 '새 응모자가 도착했어요'가 배정 인원만큼 따로 갔다(12/21 실제 사례: 3명 배정 → 새 응모자 3건 + 배정 요약 1건).
--    광고주가 한 번도 로그인하지 않은 계정이면 같은 알림이 운영자에게 '[대신 확인]'으로도 전달된다.
--    → 'pending' 으로 들어온 응모에만 '새 응모자' 알림을 보낸다. 배정은 요약 알림(operator_assigned) 한 건으로 충분하다.
-- 2) 이미 응모한 크리에이터를 강제 배정하면 상태 변경 트리거의 '선정되었어요'와 함수의 '배정되었어요'가 둘 다 나갔다.
--    → 함수의 알림은 응모 없이 새로 배정한 경우에만 보낸다.
-- 3) 선정 안내(nudge_select_applicants)가 아직 모집중인 상시 모집 캠페인에도 '모집이 마감된 지 N일'이라고 적었다.
--    → 모집중이면 '응모한 크리에이터가 최장 N일째 결과를 기다리고 있어요'로 적는다(N = 가장 오래된 대기 응모 기준).
-- 2·3 은 함수 전체를 다시 적지 않고 현재 정의에서 해당 줄만 바꾼다. 되돌리려면 치환을 반대로 하면 된다.

create or replace function public.notify_on_application_insert()
returns trigger
language plpgsql security definer set search_path to 'public'
as $$
declare
  v_owner uuid;
  v_title text;
begin
  -- 선정을 기다리는 응모(pending)만 알린다. 운영자 강제 배정은 'selected' 로 들어오고 배정 요약 알림이 따로 간다.
  if new.status <> 'pending' then
    return new;
  end if;
  select advertiser_id, title into v_owner, v_title from public.campaigns where id = new.campaign_id;
  perform public.push_notification(
    v_owner, 'new_application', '새 응모자가 도착했어요',
    left(v_title, 40) || ' 캠페인에 새 응모가 접수되었습니다.',
    '/dashboard/campaigns/' || new.campaign_id);
  return new;
end;
$$;

do $do$
declare
  v_def text;
  v_old constant text := $s$    perform public.push_notification(v_inf, 'application_selected', '체험단에 배정되었어요! 🎉', left(c.title, 40) || ' 캠페인에 운영자 배정으로 선정되었습니다. 체험 후 콘텐츠를 제출해주세요.', '/dashboard/applications');$s$;
  v_new constant text := $s$    -- 응모 없이 새로 배정한 크리에이터에게만 여기서 알린다. 이미 응모했던 크리에이터는 상태 변경 트리거
    -- (notify_on_application_status)가 '체험단에 선정되었어요'를 보내므로 여기서 또 보내면 알림·메일이 두 번 간다.
    if v_app is null then
      perform public.push_notification(v_inf, 'application_selected', '체험단에 배정되었어요! 🎉', left(c.title, 40) || ' 캠페인에 운영자 배정으로 선정되었습니다. 체험 후 콘텐츠를 제출해주세요.', '/dashboard/applications');
    end if;$s$;
begin
  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'operator_force_match';
  if v_def is null then raise exception 'operator_force_match not found'; end if;
  if position('이미 응모했던 크리에이터는 상태 변경 트리거' in v_def) > 0 then
    raise notice 'operator_force_match already patched — skipped';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old) <> 1 then
    raise exception 'operator_force_match: expected line not found exactly once — definition changed, patch by hand';
  end if;
  execute replace(v_def, v_old, v_new);
end
$do$;

do $do$
declare
  v_def text;
  v_old1 constant text := $s$'"' || left(c.title, 30) || '" 캠페인 모집이 마감된 지 ' || greatest(1, extract(day from now() - c.recruit_end))::int || '일 지났어요. 크리에이터들이 결과를 기다리고 있으니 선정을 진행해 주세요.'$s$;
  v_new1 constant text := $s$'"' || left(c.title, 30) || '" 캠페인' || case when c.status = 'open'
           then '에 응모한 크리에이터가 최장 ' || greatest(1, extract(day from now() - cnt.oldest))::int || '일째 결과를 기다리고 있어요. 선정을 진행해 주세요.'
           else ' 모집이 마감된 지 ' || greatest(1, extract(day from now() - c.recruit_end))::int || '일 지났어요. 크리에이터들이 결과를 기다리고 있으니 선정을 진행해 주세요.' end$s$;
  v_old2 constant text := $s$join lateral (select count(*) as n from public.applications a where a.campaign_id = c.id and a.status = 'pending') cnt on cnt.n > 0$s$;
  v_new2 constant text := $s$join lateral (select count(*) as n, min(a.created_at) as oldest from public.applications a where a.campaign_id = c.id and a.status = 'pending') cnt on cnt.n > 0$s$;
begin
  select pg_get_functiondef(p.oid) into v_def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'send_lifecycle_reminders';
  if v_def is null then raise exception 'send_lifecycle_reminders not found'; end if;
  if position('cnt.oldest' in v_def) > 0 then
    raise notice 'send_lifecycle_reminders already patched — skipped';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_old1, ''))) / length(v_old1) <> 1
     or (length(v_def) - length(replace(v_def, v_old2, ''))) / length(v_old2) <> 1 then
    raise exception 'send_lifecycle_reminders: expected lines not found exactly once — definition changed, patch by hand';
  end if;
  execute replace(replace(v_def, v_old1, v_new1), v_old2, v_new2);
end
$do$;
