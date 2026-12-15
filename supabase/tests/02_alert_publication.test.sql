-- Publication preconditions for scamshield_publish_alert. Rolled back; fictional data only.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email, aud, role) values
  ('20000000-0000-4000-8000-00000000000a', 'pub-mod@example.test', 'authenticated', 'authenticated'),
  ('20000000-0000-4000-8000-00000000000b', 'pub-user@example.test', 'authenticated', 'authenticated');
insert into public.scamshield_moderators (user_id) values ('20000000-0000-4000-8000-00000000000a');

create temp table fixture (name text primary key, id uuid) on commit drop;
with inserted as (
  insert into public.reports (category, encounter_channel, district, occurred_on, language,
    description, retention_acknowledged, status)
  values
    ('investment', 'sms', 'galle', current_date - 6, 'en', 'Fictional one.', true, 'triage'),
    ('investment', 'sms', 'galle', current_date - 5, 'en', 'Fictional two.', true, 'triage'),
    ('investment', 'sms', 'galle', current_date - 4, 'en', 'Fictional three.', true, 'approved_for_publication'),
    ('investment', 'sms', 'galle', current_date - 4, 'en', 'Fictional duplicate.', true, 'duplicate_candidate'),
    ('prize', 'sms', 'galle', current_date - 4, 'en', 'Fictional other category.', true, 'triage'),
    ('investment', 'sms', 'galle', current_date - 4, 'en', 'Fictional untriaged.', true, 'submitted')
  returning id, description
)
insert into fixture select description, id from inserted;

create function pg_temp.ids(variadic names text[]) returns uuid[] language sql as
  $$ select array_agg(id order by array_position(names, name)) from fixture where name = any(names) $$;
create function pg_temp.publish(ids uuid[], moderator uuid, first_seen date) returns jsonb language sql as $$
  select public.scamshield_publish_alert(ids, moderator, 'investment', 'galle', first_seen,
    current_date - 4, 'en', 'Fictional investment pattern.', 'summary_reviewed')
$$;

select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional three.'),
  '20000000-0000-4000-8000-00000000000b', current_date - 6)$$, '42501', 'moderator_required',
  'only a moderator can publish');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, '22023', 'invalid_publication_payload',
  'an alert needs at least 3 reports');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.') || pg_temp.ids('Fictional one.','Fictional two.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, '22023', 'duplicate_report_ids',
  'a report cannot be counted twice');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional duplicate.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, '22023', 'reports_not_eligible',
  'unresolved duplicates cannot be counted');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional untriaged.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, '22023', 'reports_not_eligible',
  'untriaged reports cannot be counted');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional other category.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, '22023', 'reports_not_eligible',
  'all reports must match the alert category');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional three.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 7)$$, '22023', 'reports_not_eligible',
  'the date range must match the reports');

select lives_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional three.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, 'eligible reports publish');
select is((select count(*)::int from public.reports where id = any(pg_temp.ids('Fictional one.','Fictional two.','Fictional three.'))
  and status = 'published'), 3, 'published reports change status');
select is((select count(*)::int from public.moderation_events where moderator_id = '20000000-0000-4000-8000-00000000000a'
  and action = 'published'), 3, 'each published report has an audit event');
select throws_ok($$select pg_temp.publish(pg_temp.ids('Fictional one.','Fictional two.','Fictional three.'),
  '20000000-0000-4000-8000-00000000000a', current_date - 6)$$, '22023', 'reports_not_eligible',
  'reports cannot be published twice');

select * from finish();
rollback;
