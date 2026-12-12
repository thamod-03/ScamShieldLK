-- F-10: require an explicit, auditable resolution before a duplicate candidate can return to triage.
alter table public.moderation_events
  drop constraint if exists moderation_events_reason_check;
alter table public.moderation_events
  add constraint moderation_events_reason_check check (reason in (
    'routine_triage', 'redaction_required', 'possible_duplicate', 'submission_policy',
    'summary_reviewed', 'duplicate_reviewed_distinct'
  ));

create or replace function public.scamshield_moderate_report(
  p_report_id uuid,
  p_moderator_id uuid,
  p_action text,
  p_reason text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_report public.reports%rowtype;
  v_target text;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;
  if p_action is null or p_action not in ('triage', 'needs_redaction', 'duplicate_candidate', 'rejected')
     or p_reason is null or p_reason not in (
       'routine_triage','redaction_required','possible_duplicate','submission_policy',
       'summary_reviewed','duplicate_reviewed_distinct'
     ) then
    raise exception 'invalid_moderation_action' using errcode = '22023';
  end if;

  select * into v_report from public.reports where id = p_report_id for update;
  if not found or v_report.status in ('published', 'rejected') then
    raise exception 'report_not_reviewable' using errcode = 'P0002';
  end if;
  if v_report.status = 'duplicate_candidate'
     and p_action = 'triage'
     and p_reason <> 'duplicate_reviewed_distinct' then
    raise exception 'duplicate_review_confirmation_required' using errcode = '22023';
  end if;
  if p_reason = 'duplicate_reviewed_distinct'
     and not (v_report.status = 'duplicate_candidate' and p_action = 'triage') then
    raise exception 'duplicate_review_reason_invalid' using errcode = '22023';
  end if;

  v_target := case p_action
    when 'triage' then 'triage'
    when 'needs_redaction' then 'needs_redaction'
    when 'duplicate_candidate' then 'duplicate_candidate'
    when 'rejected' then 'rejected'
  end;
  update public.reports set status = v_target where id = p_report_id;
  insert into public.moderation_events(report_id, moderator_id, action, from_status, to_status, reason)
  values (p_report_id, p_moderator_id, p_action, v_report.status, v_target, p_reason);
  return jsonb_build_object('report_id', p_report_id, 'status', v_target);
end;
$$;
revoke all on function public.scamshield_moderate_report(uuid, uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.scamshield_moderate_report(uuid, uuid, text, text)
  to service_role;
