-- F-10 ScamRadar moderation: role allowlist, audit events, grouping, and atomic publication.
create table if not exists public.scamshield_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_events (
  id uuid primary key default gen_random_uuid(),
  -- Keep minimal decision history when private report details expire at 90 days.
  -- These opaque IDs cannot restore report content after the report row is deleted.
  report_id uuid not null,
  moderator_id uuid not null,
  action text not null check (action in (
    'triage', 'needs_redaction', 'duplicate_candidate', 'rejected', 'published'
  )),
  from_status text not null,
  to_status text not null,
  reason text not null check (reason in (
    'routine_triage', 'redaction_required', 'possible_duplicate', 'submission_policy', 'summary_reviewed'
  )),
  created_at timestamptz not null default now()
);

create table if not exists public.alert_reports (
  alert_id uuid not null references public.alerts(id) on delete cascade,
  report_id uuid not null unique references public.reports(id) on delete cascade,
  primary key (alert_id, report_id)
);

alter table public.scamshield_moderators enable row level security;
alter table public.moderation_events enable row level security;
alter table public.alert_reports enable row level security;
revoke all on public.scamshield_moderators, public.moderation_events, public.alert_reports
  from anon, authenticated;
grant select, insert, update, delete on public.scamshield_moderators,
  public.moderation_events, public.alert_reports to service_role;

create or replace function public.scamshield_is_moderator(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.scamshield_moderators m
    where m.user_id = p_user_id and m.enabled
  );
$$;
revoke all on function public.scamshield_is_moderator(uuid) from public, anon, authenticated;
grant execute on function public.scamshield_is_moderator(uuid) to service_role;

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
       'routine_triage','redaction_required','possible_duplicate','submission_policy','summary_reviewed'
     ) then
    raise exception 'invalid_moderation_action' using errcode = '22023';
  end if;

  select * into v_report from public.reports where id = p_report_id for update;
  if not found or v_report.status in ('published', 'rejected') then
    raise exception 'report_not_reviewable' using errcode = 'P0002';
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
grant execute on function public.scamshield_moderate_report(uuid, uuid, text, text) to service_role;

create or replace function public.scamshield_publish_alert(
  p_report_ids uuid[],
  p_moderator_id uuid,
  p_category text,
  p_district text,
  p_first_seen date,
  p_last_seen date,
  p_language text,
  p_public_summary text,
  p_reason text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_category_count integer;
  v_first_seen date;
  v_last_seen date;
  v_alert_id uuid;
  v_report public.reports%rowtype;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;
  if p_report_ids is null or cardinality(p_report_ids) < 3 or cardinality(p_report_ids) > 50
     or p_category not in ('bank_impersonation','fake_job','investment','delivery_fee','prize','phishing','other')
     or (p_district is not null and p_district not in (
       'ampara','anuradhapura','badulla','batticaloa','colombo','galle','gampaha','hambantota',
       'jaffna','kalutara','kandy','kegalle','kilinochchi','kurunegala','mannar','matale',
       'matara','monaragala','mullaitivu','nuwara_eliya','polonnaruwa','puttalam','ratnapura',
       'trincomalee','vavuniya'))
     or p_first_seen is null or p_last_seen < p_first_seen
     or p_language not in ('en','si','ta')
     or p_public_summary is null or char_length(btrim(p_public_summary)) not between 1 and 500
     or p_reason is null or p_reason not in (
       'routine_triage','redaction_required','possible_duplicate','submission_policy','summary_reviewed'
     ) then
    raise exception 'invalid_publication_payload' using errcode = '22023';
  end if;
  if cardinality(p_report_ids) <> (select count(distinct report_id) from unnest(p_report_ids) as ids(report_id)) then
    raise exception 'duplicate_report_ids' using errcode = '22023';
  end if;

  perform 1 from public.reports where id = any(p_report_ids) order by id for update;
  select count(*), count(*) filter (where category = p_category), min(occurred_on), max(occurred_on)
    into v_count, v_category_count, v_first_seen, v_last_seen
    from public.reports
    where id = any(p_report_ids)
      and status in ('triage','duplicate_candidate','approved_for_publication')
      and delete_at > now()
      and not exists (select 1 from public.alert_reports ar where ar.report_id = reports.id);
  if v_count <> cardinality(p_report_ids)
     or v_category_count <> v_count
     or p_first_seen <> v_first_seen
     or p_last_seen <> v_last_seen then
    raise exception 'reports_not_eligible' using errcode = '22023';
  end if;

  insert into public.alerts(category, district, first_seen, last_seen, report_count,
    public_summary, language, status, last_reviewed_at)
  values (p_category, p_district, p_first_seen, p_last_seen, v_count,
    btrim(p_public_summary), p_language, 'published', now())
  returning id into v_alert_id;

  insert into public.alert_reports(alert_id, report_id)
  select v_alert_id, id from public.reports where id = any(p_report_ids);

  for v_report in select * from public.reports where id = any(p_report_ids) loop
    update public.reports set status = 'published' where id = v_report.id;
    insert into public.moderation_events(report_id, moderator_id, action, from_status, to_status, reason)
    values (v_report.id, p_moderator_id, 'published', v_report.status, 'published', p_reason);
  end loop;
  return jsonb_build_object('alert_id', v_alert_id, 'report_count', v_count, 'status', 'published');
end;
$$;
revoke all on function public.scamshield_publish_alert(uuid[], uuid, text, text, date, date, text, text, text)
  from public, anon, authenticated;
grant execute on function public.scamshield_publish_alert(uuid[], uuid, text, text, date, date, text, text, text)
  to service_role;
