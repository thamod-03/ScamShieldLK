-- Assistant retrieval: match natural questions instead of requiring every word.
--
-- websearch_to_tsquery() joins every question word with AND, so a question such as
-- "Should I share my OTP with a caller from my bank?" never matched an approved excerpt
-- and the assistant always abstained. This version keeps the same signature and the
-- same approval, freshness and language filters, but:
--   * drops words shorter than three characters and common English question words;
--   * keeps an excerpt when it contains at least two of the remaining words (or the
--     only word, for a one-word question);
--   * ranks by how many words matched, then by ts_rank_cd.
-- The question is still treated as untrusted search text only.

create or replace function public.scamshield_search_assistant_sources(
  p_query text,
  p_language text,
  p_limit integer default 5
) returns table (
  source_id text,
  title text,
  publisher text,
  canonical_url text,
  section_title text,
  excerpt text,
  language text,
  reviewed_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  with question_terms as (
    select distinct t.lexeme
    from unnest(
      pg_catalog.tsvector_to_array(
        pg_catalog.to_tsvector('simple'::regconfig, left(coalesce(p_query, ''), 1500))
      )
    ) as t(lexeme)
    where char_length(t.lexeme) >= 3
      and t.lexeme <> all (array[
        'about', 'all', 'also', 'and', 'any', 'are', 'can', 'could', 'did', 'does', 'for',
        'from', 'get', 'got', 'had', 'has', 'have', 'her', 'his', 'how', 'into', 'its',
        'just', 'should', 'some', 'than', 'that', 'the', 'their', 'them', 'then', 'there',
        'they', 'this', 'was', 'were', 'what', 'when', 'where', 'which', 'who', 'why',
        'will', 'with', 'would', 'you', 'your'
      ])
    limit 40
  ),
  query_terms as (
    select pg_catalog.to_tsquery(
             'simple'::regconfig,
             string_agg(pg_catalog.quote_literal(lexeme), ' | ')
           ) as query,
           count(*)::integer as term_count,
           array_agg(lexeme) as lexemes
    from question_terms
  ),
  scored as (
    select c.id as chunk_id,
           (
             select count(*)::integer
             from unnest(q.lexemes) as l(lexeme)
             where c.search_document @@ pg_catalog.to_tsquery(
               'simple'::regconfig, pg_catalog.quote_literal(l.lexeme)
             )
           ) as matched,
           pg_catalog.ts_rank_cd(c.search_document, q.query) as rank,
           q.term_count
    from public.assistant_source_chunks c
    join public.assistant_sources s on s.id = c.source_id
    cross join query_terms q
    where p_language in ('en', 'si', 'ta')
      and p_limit between 1 and 5
      and q.term_count > 0
      and s.language = p_language
      and c.language = p_language
      and s.status = 'approved'
      and s.review_due_on >= current_date
      and c.search_document @@ q.query
  )
  select s.id,
         s.title,
         s.publisher,
         s.canonical_url,
         c.section_title,
         c.excerpt,
         c.language,
         s.reviewed_at
  from scored sc
  join public.assistant_source_chunks c on c.id = sc.chunk_id
  join public.assistant_sources s on s.id = c.source_id
  where sc.matched >= least(2, sc.term_count)
  order by sc.matched desc, sc.rank desc, s.id, c.chunk_index
  limit least(greatest(coalesce(p_limit, 5), 1), 5);
$$;
revoke all on function public.scamshield_search_assistant_sources(text, text, integer)
  from public, anon, authenticated;
grant execute on function public.scamshield_search_assistant_sources(text, text, integer)
  to service_role;
