-- RW-21 moderation gaps: approve one report at a time, and link a confirmed duplicate.
-- Also: state conflicts now use SQLSTATE 22023. PostgREST returned P0002 as HTTP 500, so the
-- API answered "moderation unavailable" instead of a 409 conflict that reloads the queue.
-- Neither action publishes anything. Public alerts still need at least three eligible
-- reports, a reviewed summary and an explicit confirmation (scamshield_publish_alert).

-- A linked duplicate points at the report it repeats. The link is cleared if that report
-- is deleted at the end of its retention period; the audit event keeps only opaque IDs.
alter table public.reports
  add column if not exists duplicate_of uuid references public.reports(id) on delete set null;
alter table public.reports
  drop constraint if exists reports_duplicate_not_self;
alter table public.reports
  add constraint reports_duplicate_not_self check (duplicate_of is null or duplicate_of <> id);
alter table public.reports
  drop constraint if exists reports_duplicate_is_rejected;
alter table public.reports
  add constraint reports_duplicate_is_rejected check (duplicate_of is null or status = 'rejected');

alter table public.moderation_events
  drop constraint if exists moderation_events_action_check;
alter table public.moderation_events
  add constraint moderation_events_action_check check (action in (
    'triage', 'needs_redaction', 'duplicate_candidate', 'rejected', 'published',
    'approved_for_publication', 'linked_duplicate'
  ));
alter table public.moderation_events
  drop constraint if exists moderation_events_reason_check;
alter table public.moderation_events
  add constraint moderation_events_reason_check check (reason in (
    'routine_triage', 'redaction_required', 'possible_duplicate', 'submission_policy',
    'summary_reviewed', 'duplicate_reviewed_distinct', 'duplicate_confirmed'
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
  if p_action is null or p_action not in (
       'triage', 'needs_redaction', 'duplicate_candidate', 'rejected', 'approved_for_publication'
     )
     or p_reason is null or p_reason not in (
       'routine_triage','redaction_required','possible_duplicate','submission_policy',
       'summary_reviewed','duplicate_reviewed_distinct'
     ) then
    raise exception 'invalid_moderation_action' using errcode = '22023';
  end if;

  select * into v_report from public.reports where id = p_report_id for update;
  if not found or v_report.status in ('published', 'rejected') or v_report.delete_at <= now() then
    raise exception 'report_not_reviewable' using errcode = '22023';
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
  -- Approval is a deliberate second step after triage, with a reviewed-summary reason.
  if p_action = 'approved_for_publication'
     and (v_report.status <> 'triage' or p_reason <> 'summary_reviewed') then
    raise exception 'approval_requires_triaged_report' using errcode = '22023';
  end if;

  v_target := p_action;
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

-- Closes a report as a confirmed repeat of another, so it can never add to a public count.
create or replace function public.scamshield_link_duplicate_report(
  p_report_id uuid,
  p_duplicate_of uuid,
  p_moderator_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_report public.reports%rowtype;
  v_original public.reports%rowtype;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;
  if p_report_id is null or p_duplicate_of is null or p_report_id = p_duplicate_of then
    raise exception 'invalid_duplicate_link' using errcode = '22023';
  end if;

  -- Lock both rows in a fixed order to avoid deadlocks between concurrent links.
  perform 1 from public.reports where id in (p_report_id, p_duplicate_of) order by id for update;
  select * into v_report from public.reports where id = p_report_id;
  select * into v_original from public.reports where id = p_duplicate_of;
  if v_report.id is null or v_report.status in ('published', 'rejected')
     or v_report.delete_at <= now() then
    raise exception 'report_not_reviewable' using errcode = '22023';
  end if;
  -- The original must still count (or have counted): not rejected and not itself a link.
  if v_original.id is null or v_original.status = 'rejected' or v_original.duplicate_of is not null
     or v_original.category <> v_report.category then
    raise exception 'duplicate_target_invalid' using errcode = '22023';
  end if;

  update public.reports set status = 'rejected', duplicate_of = p_duplicate_of where id = p_report_id;
  insert into public.moderation_events(report_id, moderator_id, action, from_status, to_status, reason)
  values (p_report_id, p_moderator_id, 'linked_duplicate', v_report.status, 'rejected', 'duplicate_confirmed');
  return jsonb_build_object('report_id', p_report_id, 'status', 'rejected', 'duplicate_of', p_duplicate_of);
end;
$$;
revoke all on function public.scamshield_link_duplicate_report(uuid, uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.scamshield_link_duplicate_report(uuid, uuid, uuid)
  to service_role;

-- Unchanged from 202612110006 except that stale or withdrawn alerts raise 22023 (HTTP 409).
create or replace function public.scamshield_moderate_alert(
  p_alert_id uuid,
  p_moderator_id uuid,
  p_action text,
  p_reason text,
  p_expected_last_reviewed_at timestamptz,
  p_public_summary text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_alert public.alerts%rowtype;
  v_summary text;
  v_target_status text;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;
  if p_action is null or p_reason is null or p_expected_last_reviewed_at is null
     or p_action not in ('correct_summary', 'withdraw')
     or p_reason not in (
       'verified_correction', 'privacy_concern', 'outdated_information', 'other_policy'
     ) then
    raise exception 'invalid_alert_change' using errcode = '22023';
  end if;

  if p_action = 'correct_summary' then
    v_summary := btrim(coalesce(p_public_summary, ''));
    if char_length(v_summary) not between 1 and 500 then
      raise exception 'invalid_public_summary' using errcode = '22023';
    end if;
  elsif p_public_summary is not null then
    raise exception 'unexpected_public_summary' using errcode = '22023';
  end if;

  select * into v_alert from public.alerts where id = p_alert_id for update;
  if not found or v_alert.status <> 'published' then
    raise exception 'alert_not_public' using errcode = '22023';
  end if;
  if v_alert.last_reviewed_at is distinct from p_expected_last_reviewed_at then
    raise exception 'alert_state_changed' using errcode = '22023';
  end if;
  if p_action = 'correct_summary' and v_alert.public_summary = v_summary then
    raise exception 'alert_no_change' using errcode = '22023';
  end if;

  v_target_status := case when p_action = 'withdraw' then 'withdrawn' else 'published' end;
  update public.alerts
    set public_summary = case when p_action = 'correct_summary' then v_summary else public_summary end,
        status = v_target_status,
        last_reviewed_at = now()
    where id = p_alert_id;

  insert into public.alert_moderation_events(
    alert_id, moderator_id, action, reason, from_status, to_status
  ) values (
    p_alert_id, p_moderator_id, p_action, p_reason, v_alert.status, v_target_status
  );

  return jsonb_build_object(
    'alert_id', p_alert_id,
    'action', p_action,
    'status', v_target_status
  );
end;
$$;

revoke all on function public.scamshield_moderate_alert(uuid, uuid, text, text, timestamptz, text)
  from public, anon, authenticated;
grant execute on function public.scamshield_moderate_alert(uuid, uuid, text, text, timestamptz, text)
  to service_role;
