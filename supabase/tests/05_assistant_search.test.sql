-- Assistant retrieval matches natural questions. Rolled back; fictional data only.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into public.assistant_sources (id, publisher, title, canonical_url, language, status,
  reviewed_at, reviewer_id, review_due_on)
values
  ('pgtap-search-en', 'pgTAP fixture', 'Fixture notes', 'https://example.test/pgtap/en', 'en',
   'approved', now(), '50000000-0000-4000-8000-00000000000a', current_date + 30),
  ('pgtap-search-old', 'pgTAP fixture', 'Expired notes', 'https://example.test/pgtap/old', 'en',
   'approved', now() - interval '400 days', '50000000-0000-4000-8000-00000000000a', current_date - 1),
  ('pgtap-search-ta', 'pgTAP fixture', 'Fixture notes', 'https://example.test/pgtap/ta', 'ta',
   'approved', now(), '50000000-0000-4000-8000-00000000000a', current_date + 30);
insert into public.assistant_source_chunks (source_id, language, chunk_index, section_title, excerpt)
values
  ('pgtap-search-en', 'en', 0, 'Codes', 'Fixture text. Never share a zorblat code with a caller who says they are from your bank.'),
  ('pgtap-search-en', 'en', 1, 'Parcels', 'Fixture text. A parcel message asking for a small fee is a common trick.'),
  ('pgtap-search-old', 'en', 0, 'Codes', 'Fixture text. Never share a zorblat code with a bank caller.'),
  ('pgtap-search-ta', 'ta', 0, 'Codes', 'சோதனை உரை. வங்கி zorblat எண்ணைக் கேட்காது.');

create function pg_temp.hits(p_query text, p_language text default 'en') returns text[]
language sql as $$
  select coalesce(array_agg(r.source_id || ':' || r.section_title), '{}')
  from public.scamshield_search_assistant_sources(p_query, p_language, 5) r
  where r.source_id like 'pgtap-search-%'
$$;

select is(pg_temp.hits('Should I share my zorblat code with a caller from my bank?'),
  array['pgtap-search-en:Codes'], 'a natural question matches without every word present');
select is(pg_temp.hits('zorblat'), array['pgtap-search-en:Codes'],
  'a one-word question matches that word');
select is(pg_temp.hits('Can my bank close my savings account?'), '{}'::text[],
  'a single shared word in a longer question is not enough');
select is(pg_temp.hits('How do I file my income tax?'), '{}'::text[],
  'an unrelated question finds nothing');
select is(pg_temp.hits('What is the fee for this parcel?'), array['pgtap-search-en:Parcels'],
  'common question words are ignored when counting matches');
select is(pg_temp.hits('வங்கி zorblat எண்ணைக் கேட்டால் என்ன செய்வது?', 'ta'),
  array['pgtap-search-ta:Codes'], 'Tamil questions match Tamil excerpts');
select is(pg_temp.hits('zorblat bank', 'si'), '{}'::text[],
  'other languages are never returned');
select is(pg_temp.hits('?? !! a an'), '{}'::text[], 'a question with no usable words finds nothing');

select * from finish();
rollback;
