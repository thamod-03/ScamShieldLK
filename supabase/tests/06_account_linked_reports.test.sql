-- RW-06: account-linked reports. Rolled back; fictional data only.
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into auth.users (id, email, raw_user_meta_data, aud, role) values
  ('60000000-0000-4000-8000-00000000000a', 'link-a@example.test', '{"username":"link_user_a"}', 'authenticated', 'authenticated'),
  ('60000000-0000-4000-8000-00000000000b', 'link-b@example.test', '{"username":"link_user_b"}', 'authenticated', 'authenticated'),
  ('60000000-0000-4000-8000-00000000000c', 'link-c@example.test', '{}', 'authenticated', 'authenticated');

insert into public.reports (id, category, encounter_channel, occurred_on, language, description,
  retention_acknowledged, reporter_user_id, account_link_consented_at)
values
  ('61000000-0000-4000-8000-00000000000a', 'prize', 'sms', current_date - 1, 'en', 'Linked report A.', true,
   '60000000-0000-4000-8000-00000000000a', now()),
  ('61000000-0000-4000-8000-00000000000b', 'fake_job', 'sms', current_date - 1, 'en', 'Linked report B.', true,
   '60000000-0000-4000-8000-00000000000b', now()),
  ('61000000-0000-4000-8000-00000000000c', 'phishing', 'email', current_date - 1, 'en', 'Anonymous report.', true,
   null, null);

-- Data rules --------------------------------------------------------------------------
select throws_ok($$insert into public.reports (category, encounter_channel, occurred_on, language,
    retention_acknowledged, reporter_user_id)
  values ('prize', 'sms', current_date, 'en', true, '60000000-0000-4000-8000-00000000000a')$$,
  '23514', null, 'a link needs a recorded consent time');
select throws_ok($$insert into public.reports (category, encounter_channel, occurred_on, language,
    retention_acknowledged, reporter_user_id, account_link_consented_at)
  values ('prize', 'sms', current_date, 'en', true, '60000000-0000-4000-8000-00000000000c', now())$$,
  '23503', null, 'an account without a username cannot be linked');
select throws_ok($$update public.reports set reporter_user_id = '60000000-0000-4000-8000-00000000000b'
  where id = '61000000-0000-4000-8000-00000000000a'$$,
  '22023', 'report_account_link_immutable', 'a link cannot be moved to another account');
select throws_ok($$update public.reports set reporter_user_id = '60000000-0000-4000-8000-00000000000a'
  where id = '61000000-0000-4000-8000-00000000000c'$$,
  '22023', 'report_account_link_immutable', 'an anonymous report cannot be linked later');

-- Reporter access ---------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-00000000000a","role":"authenticated"}';
select results_eq($$select id::text, category, status from public.reports order by id$$,
  $$values ('61000000-0000-4000-8000-00000000000a', 'prize', 'submitted')$$,
  'a reporter sees only the status of their own linked report');
select throws_ok('select description from public.reports', '42501', null,
  'a reporter cannot read report text, even their own');
select throws_ok('select follow_up_email, evidence_path, reporter_user_id from public.reports', '42501', null,
  'a reporter cannot read contact, evidence or link columns');
select throws_ok($$update public.reports set status = 'published'$$, '42501', null,
  'a reporter cannot change a report');

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-00000000000c","role":"authenticated"}';
select is((select count(*)::integer from public.reports), 0, 'an account with no linked reports sees none');

reset role;
set local role anon;
select throws_ok('select id, status from public.reports', '42501', null, 'anonymous visitors cannot read report status');
reset role;

-- Account deletion (D15) --------------------------------------------------------------
delete from auth.users where id = '60000000-0000-4000-8000-00000000000a';
select is((select count(*)::integer from public.reports where id = '61000000-0000-4000-8000-00000000000a'), 1,
  'deleting the account keeps the report');
select ok((select reporter_user_id is null and account_link_consented_at is null
  from public.reports where id = '61000000-0000-4000-8000-00000000000a'),
  'deleting the account removes the link and the consent time');
select ok((select delete_at <= created_at + interval '90 days'
  from public.reports where id = '61000000-0000-4000-8000-00000000000a'),
  'the unlinked report keeps the normal 90-day retention');

select * from finish();
rollback;
