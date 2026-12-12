-- F-10 safety fix: unresolved possible duplicates cannot contribute to a public count.
-- Moderators must resolve a candidate back to triage before including it in a grouped alert.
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
      and status in ('triage','approved_for_publication')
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
