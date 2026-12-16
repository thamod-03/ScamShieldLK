-- RW-23: moderator trends and public district totals. Rolled back; fictional data only.
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- Start from an empty picture so existing local data does not affect the counts.
delete from public.alert_reports;
delete from public.alerts;
delete from public.moderation_events;
delete from public.reports;

insert into auth.users (id, email, aud, role) values
  ('40000000-0000-4000-8000-00000000000a', 'trend-mod@example.test', 'authenticated', 'authenticated');
insert into public.scamshield_moderators (user_id) values ('40000000-0000-4000-8000-00000000000a');

-- Helper: n reports received `days_ago` days ago.
create function pg_temp.add(p_category text, p_district text, p_days_ago integer, p_n integer,
  p_status text default 'triage') returns void language sql as $$
  insert into public.reports (category, encounter_channel, district, occurred_on, language,
    description, retention_acknowledged, status, created_at, delete_at)
  select p_category, 'sms', p_district, current_date - p_days_ago - 1, 'en', 'Trend fixture.', true,
    p_status, now() - make_interval(days => p_days_ago), now() + interval '10 days'
  from generate_series(1, p_n);
$$;
-- delivery_fee in galle: 4 now, 1 before (rising). prize in kandy: 3 now, 3 before (steady).
-- investment: 2 now, 0 before (too few). phishing: 5 rejected now (never counted).
select pg_temp.add('delivery_fee', 'galle', 2, 4);
select pg_temp.add('delivery_fee', 'galle', 20, 1);
select pg_temp.add('prize', 'kandy', 3, 3);
select pg_temp.add('prize', 'kandy', 18, 3);
select pg_temp.add('investment', 'jaffna', 1, 2);
select pg_temp.add('phishing', 'matara', 1, 5, 'rejected');
select pg_temp.add('fake_job', 'colombo', 40, 6);

create temp table trends on commit drop as
  select public.scamshield_moderation_trends('40000000-0000-4000-8000-00000000000a') as t;
create function pg_temp.category(p_category text) returns jsonb language sql as $$
  select item from trends, jsonb_array_elements(t -> 'categories') item where item ->> 'category' = p_category
$$;

select throws_ok($$select public.scamshield_moderation_trends(gen_random_uuid())$$,
  '42501', 'moderator_required', 'only moderators can read trends');
select is(pg_temp.category('delivery_fee') ->> 'rising', 'true', 'a category that grew to 3 or more is rising');
select is((pg_temp.category('delivery_fee') ->> 'previous')::int, 1, 'the previous window is counted separately');
select is(pg_temp.category('prize') ->> 'rising', 'false', 'a steady category is not rising');
select is(pg_temp.category('investment') ->> 'rising', 'false', 'fewer than 3 reports is never rising');
select is(pg_temp.category('phishing'), null, 'rejected reports (spam, linked duplicates) are not counted');
select is(pg_temp.category('fake_job'), null, 'reports older than 28 days are outside both windows');
select is((select jsonb_array_length(t -> 'patterns') from trends), 2,
  'only district patterns with 3 or more current reports are listed');
select is((select t -> 'patterns' -> 0 ->> 'district' from trends), 'galle', 'the largest pattern comes first');
select ok((select t::text not like '%Trend fixture%' from trends), 'trends never include report text');

-- Public district totals --------------------------------------------------------------
insert into public.alerts (category, district, first_seen, last_seen, report_count, public_summary, language, status, last_reviewed_at) values
  ('delivery_fee', 'galle', current_date - 9, current_date - 2, 4, 'Fixture A.', 'en', 'published', now()),
  ('prize', 'galle', current_date - 9, current_date - 2, 3, 'Fixture B.', 'si', 'published', now()),
  ('prize', 'kandy', current_date - 60, current_date - 50, 5, 'Fixture C.', 'en', 'published', now()),
  ('prize', 'jaffna', current_date - 9, current_date - 2, 9, 'Fixture D.', 'en', 'withdrawn', now()),
  ('prize', null, current_date - 9, current_date - 2, 7, 'Fixture E.', 'en', 'published', now());

select is(public.scamshield_public_district_counts(),
  '[{"district": "galle", "report_count": 7}, {"district": "kandy", "report_count": 5}]'::jsonb,
  'districts sum published alerts only, largest first');
select is(public.scamshield_public_district_counts('prize', null, null, null),
  '[{"district": "kandy", "report_count": 5}, {"district": "galle", "report_count": 3}]'::jsonb,
  'the category filter applies');
select is(public.scamshield_public_district_counts(null, null, current_date - 30, null),
  '[{"district": "galle", "report_count": 7}]'::jsonb, 'the date filter applies');

set local role anon;
select throws_ok($$select public.scamshield_public_district_counts()$$, '42501', null,
  'clients call district totals only through the API');
reset role;

select * from finish();
rollback;
