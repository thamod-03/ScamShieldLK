-- LOCAL DEVELOPMENT ONLY. Loaded by `supabase start` / `supabase db reset` on the local
-- stack (see [db.seed] in config.toml). Never apply this file to staging or production:
-- it creates accounts with a published, shared password.
--
-- Everything here is fictional. Emails use the reserved example.test domain, and the
-- report descriptions contain no real names, numbers, links or accounts.
--
-- Accounts (password for all three: LocalOnly2026):
--   moderator@example.test  @demo_mod       ScamRadar moderator allowlist
--   reviewer@example.test   @demo_reviewer  Assistant source-reviewer allowlist
--   learner@example.test    @demo_learner   ordinary account

do $$
declare
  seed_users constant jsonb := '[
    {"id": "00000000-0000-4000-8000-000000000001", "email": "moderator@example.test", "username": "demo_mod"},
    {"id": "00000000-0000-4000-8000-000000000002", "email": "reviewer@example.test",  "username": "demo_reviewer"},
    {"id": "00000000-0000-4000-8000-000000000003", "email": "learner@example.test",   "username": "demo_learner"}
  ]';
  seed_user jsonb;
  user_uuid uuid;
begin
  for seed_user in select * from jsonb_array_elements(seed_users) loop
    user_uuid := (seed_user->>'id')::uuid;

    -- The on_auth_user_created_profile trigger creates public.profiles from the username.
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new
    ) values (
      '00000000-0000-0000-0000-000000000000', user_uuid, 'authenticated', 'authenticated',
      seed_user->>'email', extensions.crypt('LocalOnly2026', extensions.gen_salt('bf')), now(),
      '{"provider": "email", "providers": ["email"]}',
      jsonb_build_object('username', seed_user->>'username'),
      now(), now(), '', '', '', ''
    ) on conflict (id) do nothing;

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), user_uuid, user_uuid::text,
      jsonb_build_object('sub', user_uuid::text, 'email', seed_user->>'email', 'email_verified', true),
      'email', now(), now(), now()
    ) on conflict do nothing;
  end loop;
end $$;

insert into public.scamshield_moderators (user_id)
values ('00000000-0000-4000-8000-000000000001')
on conflict (user_id) do nothing;

insert into public.assistant_source_reviewers (user_id)
values ('00000000-0000-4000-8000-000000000002')
on conflict (user_id) do nothing;

-- Fictional private reports for the moderator queue. The first three describe the same
-- pattern so they can be grouped and published (alerts need at least three reports).
insert into public.reports (
  category, encounter_channel, district, occurred_on, language, description, retention_acknowledged, status
) values
  ('delivery_fee', 'sms', 'colombo', current_date - 3, 'en',
   '[Fictional local seed] A text said a parcel was held and asked for a small fee through a link before delivery.',
   true, 'submitted'),
  ('delivery_fee', 'sms', 'colombo', current_date - 2, 'en',
   '[Fictional local seed] Message claimed a courier needed a customs fee paid today or the parcel would be returned.',
   true, 'submitted'),
  ('delivery_fee', 'sms', 'colombo', current_date - 1, 'en',
   '[Fictional local seed] Text about an undelivered package asking for a release fee through a payment page.',
   true, 'submitted'),
  ('fake_job', 'messaging_app', 'kandy', current_date - 5, 'en',
   '[Fictional local seed] Remote job offer asked for a registration fee before training could start.',
   true, 'triage'),
  ('bank_impersonation', 'phone_call', null, current_date - 1, 'en',
   '[Fictional local seed] Caller said they were from a bank and asked for the code sent by text.',
   true, 'submitted');
