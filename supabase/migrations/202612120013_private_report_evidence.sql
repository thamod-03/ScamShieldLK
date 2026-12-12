alter table public.reports add column if not exists evidence_path text;
alter table public.reports drop constraint if exists reports_status_check;
alter table public.reports add constraint reports_status_check check (status in (
  'submitted', 'triage', 'needs_redaction', 'duplicate_candidate', 'rejected',
  'approved_for_publication', 'published', 'evidence_pending'
));
alter table public.reports drop constraint if exists reports_evidence_path_format;
alter table public.reports add constraint reports_evidence_path_format
  check (evidence_path is null or evidence_path ~ '^reports/[0-9a-f-]{36}\.png$');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-evidence', 'report-evidence', false, 5242880, array['image/png']::text[])
on conflict (id) do update set public = false, file_size_limit = 5242880,
  allowed_mime_types = array['image/png']::text[];

drop policy if exists "deny client access to report evidence" on storage.objects;
create policy "deny client access to report evidence" on storage.objects
as restrictive for all to anon, authenticated
using (bucket_id <> 'report-evidence') with check (bucket_id <> 'report-evidence');

create or replace function public.scamshield_expired_report_evidence(p_limit integer default 100)
returns table(report_id uuid, evidence_path text, report_status text)
language sql security definer set search_path = '' as $$
  select r.id, r.evidence_path, r.status::text
  from public.reports r
  where r.evidence_path is not null and (
    (r.status::text = 'evidence_pending' and r.created_at < now() - interval '1 hour')
    or (r.delete_at <= now() and not exists (
      select 1 from public.alert_reports ar join public.alerts a on a.id = ar.alert_id
      where ar.report_id = r.id and a.status = 'published'
    ))
  )
  order by r.created_at asc limit greatest(1, least(coalesce(p_limit, 100), 100));
$$;
revoke all on function public.scamshield_expired_report_evidence(integer) from public, anon, authenticated;
grant execute on function public.scamshield_expired_report_evidence(integer) to service_role;

select cron.unschedule(jobid) from cron.job where jobname = 'scamshield-delete-expired-reports';
select cron.schedule('scamshield-delete-expired-reports', '17 2 * * *', $job$
  delete from public.reports r where r.delete_at <= now() and r.evidence_path is null
    and r.status::text <> 'evidence_pending'
    and not exists (select 1 from public.alert_reports ar join public.alerts a on a.id = ar.alert_id
      where ar.report_id = r.id and a.status = 'published');
$job$);

create or replace function public.scamshield_moderation_analytics(p_moderator_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_since timestamptz := now() - interval '30 days';
  v_today date := (now() at time zone 'Asia/Colombo')::date;
  v_report_count integer;
  v_status_counts jsonb;
  v_category_counts jsonb;
  v_daily_counts jsonb;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then raise exception 'moderator_required' using errcode = '42501'; end if;
  select count(*)::integer into v_report_count from public.reports
    where status::text <> 'evidence_pending' and created_at >= v_since and delete_at > now();
  select coalesce(jsonb_agg(jsonb_build_object('status', grouped.status, 'count', grouped.report_count) order by grouped.status), '[]'::jsonb)
    into v_status_counts from (select status, count(*)::integer report_count from public.reports
      where status::text <> 'evidence_pending' and created_at >= v_since and delete_at > now() group by status) grouped;
  select coalesce(jsonb_agg(jsonb_build_object('category', grouped.category, 'count', grouped.report_count) order by grouped.category), '[]'::jsonb)
    into v_category_counts from (select category, count(*)::integer report_count from public.reports
      where status::text <> 'evidence_pending' and created_at >= v_since and delete_at > now() group by category) grouped;
  select coalesce(jsonb_agg(jsonb_build_object('day', to_char(days.local_day, 'YYYY-MM-DD'), 'count', daily.report_count) order by days.local_day), '[]'::jsonb)
    into v_daily_counts from (select v_today - offsets.day_index local_day from generate_series(0, 13) offsets(day_index)) days
    cross join lateral (select count(*)::integer report_count from public.reports r
      where r.status::text <> 'evidence_pending' and r.created_at >= v_since and r.delete_at > now()
        and r.created_at >= (days.local_day::timestamp at time zone 'Asia/Colombo')
        and r.created_at < ((days.local_day + 1)::timestamp at time zone 'Asia/Colombo')) daily;
  return jsonb_build_object('generated_at', now(), 'report_count', v_report_count,
    'status_counts', v_status_counts, 'category_counts', v_category_counts, 'daily_counts', v_daily_counts);
end; $$;
revoke all on function public.scamshield_moderation_analytics(uuid) from public, anon, authenticated;
grant execute on function public.scamshield_moderation_analytics(uuid) to service_role;

comment on column public.reports.evidence_path is 'Private Storage object path; never expose publicly. Remove object through Storage API before clearing path.';
