-- F-10 private moderator analytics: return aggregates only, never report text or contact details.
create or replace function public.scamshield_moderation_analytics(p_moderator_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_since timestamptz := now() - interval '30 days';
  v_today date := (now() at time zone 'Asia/Colombo')::date;
  v_report_count integer;
  v_status_counts jsonb;
  v_category_counts jsonb;
  v_daily_counts jsonb;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;

  select count(*)::integer into v_report_count
  from public.reports
  where created_at >= v_since and delete_at > now();

  select coalesce(jsonb_agg(jsonb_build_object('status', grouped.status, 'count', grouped.report_count)
    order by grouped.status), '[]'::jsonb)
    into v_status_counts
  from (
    select status, count(*)::integer as report_count
    from public.reports
    where created_at >= v_since and delete_at > now()
    group by status
  ) grouped;

  select coalesce(jsonb_agg(jsonb_build_object('category', grouped.category, 'count', grouped.report_count)
    order by grouped.category), '[]'::jsonb)
    into v_category_counts
  from (
    select category, count(*)::integer as report_count
    from public.reports
    where created_at >= v_since and delete_at > now()
    group by category
  ) grouped;

  select coalesce(jsonb_agg(jsonb_build_object(
    'day', to_char(days.local_day, 'YYYY-MM-DD'),
    'count', daily.report_count
  ) order by days.local_day), '[]'::jsonb)
    into v_daily_counts
  from (
    select v_today - offsets.day_index as local_day
    from generate_series(0, 13) as offsets(day_index)
  ) days
  cross join lateral (
    select count(*)::integer as report_count
    from public.reports r
    where r.created_at >= v_since
      and r.delete_at > now()
      and r.created_at >= (days.local_day::timestamp at time zone 'Asia/Colombo')
      and r.created_at < ((days.local_day + 1)::timestamp at time zone 'Asia/Colombo')
  ) daily;

  return jsonb_build_object(
    'generated_at', now(),
    'report_count', v_report_count,
    'status_counts', v_status_counts,
    'category_counts', v_category_counts,
    'daily_counts', v_daily_counts
  );
end;
$$;
revoke all on function public.scamshield_moderation_analytics(uuid) from public, anon, authenticated;
grant execute on function public.scamshield_moderation_analytics(uuid) to service_role;
