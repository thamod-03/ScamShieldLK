-- RW-23 emerging-pattern analytics and the public district view.
-- Both functions return aggregate counts only: never report text, contact details, IDs or
-- anything more precise than a district. Only the API's service role can call them.

-- Moderator-only: compare the last 14 Sri Lanka days with the 14 days before, by category
-- and by category and district. Counts include retained reports in every moderation state
-- except rejected (spam, policy and confirmed duplicate links) and unfinished uploads, so a
-- repeat of the same incident is not counted twice once a moderator links it.
create or replace function public.scamshield_moderation_trends(p_moderator_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Asia/Colombo')::date;
  v_current_start timestamptz := ((v_today - 13)::timestamp at time zone 'Asia/Colombo');
  v_previous_start timestamptz := ((v_today - 27)::timestamp at time zone 'Asia/Colombo');
  v_categories jsonb;
  v_patterns jsonb;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;

  with windowed as (
    select r.category, r.district,
      (r.created_at >= v_current_start) as is_current
    from public.reports r
    where r.created_at >= v_previous_start
      and r.delete_at > now()
      and r.status::text not in ('rejected', 'evidence_pending')
  ),
  by_category as (
    select category,
      count(*) filter (where is_current)::integer as current_count,
      count(*) filter (where not is_current)::integer as previous_count
    from windowed group by category
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'category', category,
      'current', current_count,
      'previous', previous_count,
      'rising', current_count >= 3 and current_count > previous_count
        and (previous_count = 0 or current_count * 2 >= previous_count * 3)
    ) order by current_count desc, category), '[]'::jsonb)
    into v_categories
    from by_category;

  -- Category and district pairs with at least three reports in the current window.
  with windowed as (
    select r.category, r.district,
      (r.created_at >= v_current_start) as is_current
    from public.reports r
    where r.created_at >= v_previous_start
      and r.delete_at > now()
      and r.district is not null
      and r.status::text not in ('rejected', 'evidence_pending')
  ),
  by_pair as (
    select category, district,
      count(*) filter (where is_current)::integer as current_count,
      count(*) filter (where not is_current)::integer as previous_count
    from windowed group by category, district
  )
  select coalesce(jsonb_agg(item order by (item ->> 'current')::integer desc, item ->> 'category', item ->> 'district'), '[]'::jsonb)
    into v_patterns
    from (
      select jsonb_build_object(
        'category', category,
        'district', district,
        'current', current_count,
        'previous', previous_count,
        'rising', current_count > previous_count
          and (previous_count = 0 or current_count * 2 >= previous_count * 3)
      ) as item
      from by_pair
      where current_count >= 3
      order by current_count desc, category, district
      limit 10
    ) top_pairs;

  return jsonb_build_object(
    'generated_at', now(),
    'window_days', 14,
    'current_from', to_char(v_today - 13, 'YYYY-MM-DD'),
    'previous_from', to_char(v_today - 27, 'YYYY-MM-DD'),
    'categories', v_categories,
    'patterns', v_patterns
  );
end;
$$;
revoke all on function public.scamshield_moderation_trends(uuid) from public, anon, authenticated;
grant execute on function public.scamshield_moderation_trends(uuid) to service_role;

-- Public: community-submission totals per district, from published alerts only. Districts
-- below three are left out, and so are alerts without a district. Filters match /alerts.
create or replace function public.scamshield_public_district_counts(
  p_category text default null,
  p_language text default null,
  p_date_from date default null,
  p_date_to date default null
) returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('district', district, 'report_count', total)
    order by total desc, district), '[]'::jsonb)
  from (
    select a.district, sum(a.report_count)::integer as total
    from public.alerts a
    where a.status = 'published'
      and a.district is not null
      and a.report_count >= 3
      and (p_category is null or a.category = p_category)
      and (p_language is null or a.language = p_language)
      and (p_date_from is null or a.last_seen >= p_date_from)
      and (p_date_to is null or a.first_seen <= p_date_to)
    group by a.district
    having sum(a.report_count) >= 3
  ) totals;
$$;
revoke all on function public.scamshield_public_district_counts(text, text, date, date)
  from public, anon, authenticated;
grant execute on function public.scamshield_public_district_counts(text, text, date, date)
  to service_role;
