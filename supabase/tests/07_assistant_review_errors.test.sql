-- Assistant source review errors map to client errors (HTTP 400, API 409). Rolled back; fictional.
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users (id, email, aud, role) values
  ('80000000-0000-4000-8000-00000000000a', 'source-reviewer@example.test', 'authenticated', 'authenticated');
insert into public.assistant_source_reviewers (user_id) values ('80000000-0000-4000-8000-00000000000a');

select lives_ok($$select public.scamshield_propose_assistant_source(
    '80000000-0000-4000-8000-00000000000a', 'pgtap-review-errors', 'pgTAP fixture (not a real source)',
    'Fixture', 'https://example.test/pgtap/review', 'en', null,
    '[{"section_title":"Fixture","excerpt":"Fixture text only."}]'::jsonb)$$,
  'a reviewer can propose a source');

select throws_ok($$select public.scamshield_review_assistant_source(
    '80000000-0000-4000-8000-00000000000a', 'pgtap-no-such-source', 'approve', 'content_verified', current_date + 30)$$,
  '22023', 'assistant_source_not_found', 'an unknown source is a client error, not a server error');

select throws_ok($$select public.scamshield_review_assistant_source(
    '80000000-0000-4000-8000-00000000000a', 'pgtap-review-errors', 'revoke', 'outdated_or_changed')$$,
  '22023', 'assistant_source_state_conflict', 'revoking a source that was never approved is a state conflict');

select public.scamshield_review_assistant_source(
  '80000000-0000-4000-8000-00000000000a', 'pgtap-review-errors', 'approve', 'content_verified', current_date + 30);
select throws_ok($$select public.scamshield_review_assistant_source(
    '80000000-0000-4000-8000-00000000000a', 'pgtap-review-errors', 'approve', 'content_verified', current_date + 30)$$,
  '22023', 'assistant_source_state_conflict', 'approving twice (two reviewers at once) is a state conflict');

select * from finish();
rollback;
