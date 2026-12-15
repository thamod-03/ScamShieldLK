-- RLS and grant checks. Runs in a transaction that is rolled back; all data is fictional.
begin;
create extension if not exists pgtap with schema extensions;
select plan(30);

-- Two fictional accounts. The profile trigger creates their usernames.
insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('10000000-0000-4000-8000-00000000000a', 'rls-a@example.test', '{"username":"rls_user_a"}', 'authenticated', 'authenticated'),
  ('10000000-0000-4000-8000-00000000000b', 'rls-b@example.test', '{"username":"rls_user_b"}', 'authenticated', 'authenticated');
insert into public.academy_progress (user_id, lesson_slug) values
  ('10000000-0000-4000-8000-00000000000a', 'fake-job'),
  ('10000000-0000-4000-8000-00000000000b', 'delivery-fee');
insert into public.reports (category, encounter_channel, district, occurred_on, language, description, retention_acknowledged)
  values ('prize', 'sms', 'kandy', current_date - 2, 'en', 'Fictional private report text.', true);
insert into public.alerts (category, district, first_seen, last_seen, report_count, public_summary, language, status, last_reviewed_at) values
  ('prize', 'kandy', current_date - 9, current_date - 2, 3, 'RLS fixture published alert.', 'en', 'published', now()),
  ('prize', 'kandy', current_date - 9, current_date - 2, 3, 'RLS fixture withdrawn alert.', 'en', 'withdrawn', now());

-- Anonymous visitors -----------------------------------------------------------------
set local role anon;
select is((select count(*)::int from public.alerts where public_summary like 'RLS fixture%'), 1,
  'anon sees only published alerts');
select throws_ok('select * from public.reports', '42501', null, 'anon cannot read private reports');
select throws_ok($$insert into public.reports (category, encounter_channel, occurred_on, language, retention_acknowledged)
  values ('prize','sms',current_date,'en',true)$$, '42501', null, 'anon cannot insert reports directly');
select throws_ok('select * from public.profiles', '42501', null, 'anon cannot read profiles');
select throws_ok('select * from public.academy_progress', '42501', null, 'anon cannot read progress');
select throws_ok('select * from public.scamshield_moderators', '42501', null, 'anon cannot read moderator list');
select throws_ok('select * from public.moderation_events', '42501', null, 'anon cannot read moderation audit');
select throws_ok('select * from public.alert_reports', '42501', null, 'anon cannot link alerts to reports');
select throws_ok('select * from public.assistant_sources', '42501', null, 'anon cannot read source drafts');
select throws_ok('select * from public.api_rate_limit_buckets', '42501', null, 'anon cannot read rate-limit buckets');
select throws_ok('select * from public.assistant_feedback_daily', '42501', null, 'anon cannot read feedback totals');
select throws_ok($$select public.scamshield_publish_alert(array[]::uuid[], gen_random_uuid(), 'prize', null,
  current_date, current_date, 'en', 'x', 'summary_reviewed')$$, '42501', null, 'anon cannot publish alerts');
select throws_ok($$select public.scamshield_consume_rate_limit('k', 'assistant', 1, 60)$$, '42501', null,
  'anon cannot call the rate limiter');
-- Supabase default privileges let anon execute public functions; the function itself refuses.
select is(public.set_username('anon_name'), 'signed_out', 'anon cannot set a username');
select is(public.username_available('rls_user_a'), false, 'a taken username is reported as unavailable');
reset role;

-- Signed-in user A --------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-00000000000a","role":"authenticated"}';
select is((select array_agg(lesson_slug) from public.academy_progress), array['fake-job'],
  'a user reads only their own progress');
select is((select array_agg(username) from public.profiles), array['rls_user_a'],
  'a user reads only their own profile');
select throws_ok($$insert into public.academy_progress (user_id, lesson_slug)
  values ('10000000-0000-4000-8000-00000000000b', 'fake-job')$$, '42501', null,
  'a user cannot write progress for someone else');
select is_empty($$update public.academy_progress set completed_at = now()
  where user_id = '10000000-0000-4000-8000-00000000000b' returning 1$$,
  'a user cannot change someone else''s progress');
select is_empty($$delete from public.academy_progress
  where user_id = '10000000-0000-4000-8000-00000000000b' returning 1$$,
  'a user cannot delete someone else''s progress');
select throws_ok($$update public.profiles set username = 'stolen_name'$$, '42501', null,
  'profiles cannot be edited directly');
select throws_ok('select * from public.reports', '42501', null, 'signed-in users cannot read private reports');
select throws_ok('select * from public.scamshield_moderators', '42501', null,
  'signed-in users cannot read the moderator list');
select throws_ok($$select public.scamshield_moderate_report(gen_random_uuid(), gen_random_uuid(), 'triage', 'routine_triage')$$,
  '42501', null, 'signed-in users cannot call moderation RPCs');
select is(public.set_username('rls_user_b'), 'taken', 'set_username refuses a taken name');
select is(public.set_username('bank_helper'), 'reserved', 'set_username refuses reserved words');
select is(public.set_username('12345'), 'invalid', 'set_username refuses names without letters');
select is(public.set_username('rls_renamed'), 'saved', 'set_username saves a valid name for the caller');
reset role;

select is((select username from public.profiles where user_id = '10000000-0000-4000-8000-00000000000a'),
  'rls_renamed', 'the rename applied to the caller only');
select is((select username from public.profiles where user_id = '10000000-0000-4000-8000-00000000000b'),
  'rls_user_b', 'the other profile is unchanged');

select * from finish();
rollback;
