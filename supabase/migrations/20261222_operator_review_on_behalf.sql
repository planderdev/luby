-- 운영자 대신 검수 (2026-12-22)
--
-- 콘텐츠 승인·수정 요청(approve_submission / request_submission_revision)은 캠페인 광고주 본인만 할 수 있다.
-- 그런데 운영자가 광고주 명의로 대신 등록한 캠페인은 그 광고주 계정에 아무도 로그인하지 않는 경우가 있어
-- (내부 계정 명의로 올린 관리형 캠페인), 크리에이터가 콘텐츠를 제출해도 검수할 사람이 없고 포인트도 지급되지 않는다.
-- 이런 캠페인에 한해 운영자가 대신 검수할 수 있게 한다. 범위·기록:
--   - 운영자가 대신 등록한 캠페인(operator_audit_log 'campaign_created_on_behalf'), 또는
--   - 광고주가 한 번도 로그인하지 않은 캠페인
--   - 그 밖의 캠페인은 광고주가 직접 검수한다(운영자 호출 거부).
--   - 승인·수정 요청마다 운영 기록을 남기고 광고주에게도 알린다.

create or replace function public.operator_review_scope(p_campaign_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_adv uuid;
  v_last timestamptz;
begin
  if not public.is_operator() then
    raise exception 'operator only' using errcode = '42501';
  end if;
  select c.advertiser_id into v_adv from public.campaigns c where c.id = p_campaign_id;
  if v_adv is null then
    return null;
  end if;
  if exists (
    select 1 from public.operator_audit_log l
    where l.action = 'campaign_created_on_behalf' and l.target_type = 'campaign' and l.target_id = p_campaign_id
  ) then
    return 'on_behalf';
  end if;
  select u.last_sign_in_at into v_last from auth.users u where u.id = v_adv;
  if v_last is null then
    return 'never_signed_in';
  end if;
  return null;
end;
$$;

comment on function public.operator_review_scope(uuid) is
  '운영자 대신 검수 가능 여부 — on_behalf(운영자 대신 등록) / never_signed_in(광고주 미로그인) / null(광고주가 직접 검수). 운영자 전용.';

create or replace function public.operator_review_submission(
  p_submission_id uuid,
  p_decision text,
  p_feedback text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_app uuid;
  v_inf uuid;
  v_campaign uuid;
  v_owner uuid;
  v_title text;
  v_points integer;
  v_scope text;
  v_feedback text;
begin
  if not public.is_operator() then
    raise exception 'operator only' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('approve', 'revision') then
    raise exception 'invalid decision' using errcode = '22023';
  end if;

  select s.application_id, a.influencer_id, c.id, c.advertiser_id, c.title, c.point_amount
    into v_app, v_inf, v_campaign, v_owner, v_title, v_points
  from public.submissions s
  join public.applications a on a.id = s.application_id
  join public.campaigns c on c.id = a.campaign_id
  where s.id = p_submission_id
    and s.status = 'submitted'
  for update of s;

  if v_app is null then
    raise exception '검수할 수 있는 제출이 아닙니다. 이미 처리되었는지 확인해 주세요.' using errcode = 'P0002';
  end if;

  v_scope := public.operator_review_scope(v_campaign);
  if v_scope is null then
    raise exception '광고주가 직접 검수하는 캠페인입니다.' using errcode = '42501';
  end if;

  if p_decision = 'approve' then
    -- approve_submission 과 같은 처리(제출 승인 + 응모 완료 + 포인트 지급). 한쪽을 고치면 다른 쪽도 고칠 것.
    update public.submissions
    set status = 'approved', feedback = null, reviewed_at = now()
    where id = p_submission_id;

    update public.applications
    set status = 'completed'
    where id = v_app;

    update public.influencers
    set total_points = total_points + coalesce(v_points, 0)
    where profile_id = v_inf;
  else
    v_feedback := nullif(trim(coalesce(p_feedback, '')), '');
    if v_feedback is null then
      raise exception '수정 요청 사유를 입력해 주세요.' using errcode = '22023';
    end if;
    -- request_submission_revision 과 같은 처리.
    update public.submissions
    set status = 'revision_requested', feedback = left(v_feedback, 1000), reviewed_at = now()
    where id = p_submission_id;
  end if;

  perform public.audit_log(
    case when p_decision = 'approve' then 'submission_approved_on_behalf' else 'submission_revision_on_behalf' end,
    'campaign', v_campaign, left(v_title, 120),
    jsonb_build_object(
      'submission_id', p_submission_id,
      'influencer_id', v_inf,
      'scope', v_scope,
      'points', case when p_decision = 'approve' then coalesce(v_points, 0) else null end
    )
  );

  -- 크리에이터 알림(승인·수정 요청)은 제출 상태 트리거가 보낸다. 여기서는 광고주에게 '운영자가 대신 처리했다'만 남긴다.
  perform public.push_notification(
    v_owner, 'submission_reviewed_by_operator',
    case when p_decision = 'approve' then '운영자가 콘텐츠를 대신 승인했어요' else '운영자가 콘텐츠 수정을 대신 요청했어요' end,
    left(v_title, 40) || case when p_decision = 'approve'
      then ' 캠페인의 제출 콘텐츠를 운영자가 대신 승인해 크리에이터에게 ' || coalesce(v_points, 0) || 'P가 지급되었습니다.'
      else ' 캠페인의 제출 콘텐츠에 운영자가 대신 수정을 요청했습니다.' end,
    '/dashboard/campaigns/' || v_campaign
  );

  return jsonb_build_object(
    'decision', p_decision,
    'scope', v_scope,
    'points', case when p_decision = 'approve' then coalesce(v_points, 0) else 0 end
  );
end;
$$;

comment on function public.operator_review_submission(uuid, text, text) is
  '운영자 대신 검수 — 대신 등록했거나 광고주가 로그인한 적 없는 캠페인의 제출을 승인(approve)·수정 요청(revision)한다. 운영 기록 + 광고주 알림.';

revoke all on function public.operator_review_scope(uuid) from public, anon;
revoke all on function public.operator_review_submission(uuid, text, text) from public, anon;
grant execute on function public.operator_review_scope(uuid) to authenticated, service_role;
grant execute on function public.operator_review_submission(uuid, text, text) to authenticated, service_role;
