-- RW-21: single-report approval and confirmed duplicate links. Rolled back; fictional data only.
begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

insert into auth.users (id, email, aud, role) values
  ('30000000-0000-4000-8000-00000000000a', 'gap-mod@example.test', 'authenticated', 'authenticated'),
  ('30000000-0000-4000-8000-00000000000b', 'gap-user@example.test', 'authenticated', 'authenticated');
insert into public.scamshield_moderators (user_id) values ('30000000-0000-4000-8000-00000000000a');

create temp table fixture (name text primary key, id uuid) on commit drop;
with inserted as (
  insert into public.reports (category, encounter_channel, district, occurred_on, language,
    description, retention_acknowledged, status)
  values
    ('fake_job', 'sms', 'matara', current_date - 6, 'en', 'Gap triaged A.', true, 'triage'),
    ('fake_job', 'sms', 'matara', current_date - 5, 'en', 'Gap triaged B.', true, 'triage'),
    ('fake_job', 'sms', 'matara', current_date - 4, 'en', 'Gap triaged C.', true, 'triage'),
    ('fake_job', 'sms', 'matara', current_date - 4, 'en', 'Gap submitted.', true, 'submitted'),
    ('fake_job', 'sms', 'matara', current_date - 4, 'en', 'Gap repeat.', true, 'duplicate_candidate'),
    ('prize', 'sms', 'matara', current_date - 4, 'en', 'Gap other category.', true, 'triage'),
    ('fake_job', 'sms', 'matara', current_date - 4, 'en', 'Gap rejected.', true, 'rejected')
  returning id, description
)
insert into fixture select description, id from inserted;
create function pg_temp.id(p_name text) returns uuid language sql as $$ select id from fixture where name = p_name $$;

-- Approval -----------------------------------------------------------------------------
create temp table alerts_before on commit drop as select count(*)::int as n from public.alerts;
select throws_ok($$select public.scamshield_moderate_report(pg_temp.id('Gap submitted.'),
  '30000000-0000-4000-8000-00000000000a', 'approved_for_publication', 'summary_reviewed')$$,
  '22023', 'approval_requires_triaged_report', 'only triaged reports can be approved');
select throws_ok($$select public.scamshield_moderate_report(pg_temp.id('Gap triaged A.'),
  '30000000-0000-4000-8000-00000000000a', 'approved_for_publication', 'routine_triage')$$,
  '22023', 'approval_requires_triaged_report', 'approval needs the reviewed-summary reason');
select throws_ok($$select public.scamshield_moderate_report(pg_temp.id('Gap triaged A.'),
  '30000000-0000-4000-8000-00000000000b', 'approved_for_publication', 'summary_reviewed')$$,
  '42501', 'moderator_required', 'only a moderator can approve');
select lives_ok($$select public.scamshield_moderate_report(pg_temp.id('Gap triaged A.'),
  '30000000-0000-4000-8000-00000000000a', 'approved_for_publication', 'summary_reviewed')$$,
  'a triaged report can be approved');
select is((select status from public.reports where id = pg_temp.id('Gap triaged A.')),
  'approved_for_publication', 'approval changes the status');
select is((select count(*)::int from public.alerts), (select n from alerts_before), 'approval publishes nothing');
select is((select action from public.moderation_events where report_id = pg_temp.id('Gap triaged A.')),
  'approved_for_publication', 'approval is audited');
select lives_ok($$select public.scamshield_moderate_report(pg_temp.id('Gap triaged A.'),
  '30000000-0000-4000-8000-00000000000a', 'triage', 'routine_triage')$$,
  'approval can be undone by marking the report triaged again');

-- Duplicate links ----------------------------------------------------------------------
create function pg_temp.link(p_report text, p_original text, p_moderator uuid default '30000000-0000-4000-8000-00000000000a')
  returns jsonb language sql as $$
  select public.scamshield_link_duplicate_report(pg_temp.id(p_report), pg_temp.id(p_original), p_moderator)
$$;
select throws_ok($$select pg_temp.link('Gap repeat.', 'Gap triaged B.', '30000000-0000-4000-8000-00000000000b')$$,
  '42501', 'moderator_required', 'only a moderator can link duplicates');
select throws_ok($$select pg_temp.link('Gap repeat.', 'Gap repeat.')$$,
  '22023', 'invalid_duplicate_link', 'a report cannot be linked to itself');
select throws_ok($$select pg_temp.link('Gap repeat.', 'Gap other category.')$$,
  '22023', 'duplicate_target_invalid', 'the original must be in the same category');
select throws_ok($$select pg_temp.link('Gap repeat.', 'Gap rejected.')$$,
  '22023', 'duplicate_target_invalid', 'the original cannot be a rejected report');
select lives_ok($$select pg_temp.link('Gap repeat.', 'Gap triaged B.')$$, 'a confirmed duplicate can be linked');
select results_eq(
  $$select status, duplicate_of from public.reports where id = pg_temp.id('Gap repeat.')$$,
  $$values ('rejected'::text, pg_temp.id('Gap triaged B.'))$$,
  'the linked report is closed and points at the original');
select is((select reason from public.moderation_events where report_id = pg_temp.id('Gap repeat.') and action = 'linked_duplicate'),
  'duplicate_confirmed', 'the link is audited');
select throws_ok($$select pg_temp.link('Gap repeat.', 'Gap triaged C.')$$,
  '22023', 'report_not_reviewable', 'a linked report cannot be linked again');
select throws_ok($$select pg_temp.link('Gap triaged C.', 'Gap repeat.')$$,
  '22023', 'duplicate_target_invalid', 'a linked report cannot be used as an original');
select throws_ok($$select public.scamshield_publish_alert(
    array[pg_temp.id('Gap triaged B.'), pg_temp.id('Gap triaged C.'), pg_temp.id('Gap repeat.')],
    '30000000-0000-4000-8000-00000000000a', 'fake_job', 'matara', current_date - 5, current_date - 4,
    'en', 'Fictional job pattern.', 'summary_reviewed')$$,
  '22023', 'reports_not_eligible', 'a linked duplicate can never be counted in an alert');

-- Stale alert edits are conflicts (HTTP 409), not server errors.
insert into public.alerts (id, category, district, first_seen, last_seen, report_count, public_summary, language, status, last_reviewed_at)
  values ('30000000-0000-4000-8000-0000000000a1', 'fake_job', 'matara', current_date - 9, current_date - 2, 3,
    'Gap fixture alert.', 'en', 'published', now() - interval '1 hour');
select throws_ok($$select public.scamshield_moderate_alert('30000000-0000-4000-8000-0000000000a1',
  '30000000-0000-4000-8000-00000000000a', 'withdraw', 'outdated_information', now(), null)$$,
  '22023', 'alert_state_changed', 'a stale alert edit is reported as a conflict');

set local role authenticated;
select throws_ok($$select public.scamshield_link_duplicate_report(gen_random_uuid(), gen_random_uuid(), gen_random_uuid())$$,
  '42501', null, 'signed-in users cannot call the link RPC');
reset role;

select * from finish();
rollback;
