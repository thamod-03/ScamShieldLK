-- F-06: only reviewed, current, language-matched source excerpts are searchable.
create table if not exists public.assistant_sources (
  id text primary key check (char_length(id) between 1 and 80),
  publisher text not null check (char_length(publisher) between 1 and 160),
  title text not null check (char_length(title) between 1 and 200),
  canonical_url text not null check (
    char_length(canonical_url) <= 2048 and canonical_url ~ '^https://'
  ),
  language text not null check (language in ('en', 'si', 'ta')),
  publication_date date,
  status text not null default 'proposed' check (status in ('proposed', 'approved', 'revoked')),
  reviewed_at timestamptz,
  reviewer_id uuid,
  review_due_on date,
  created_at timestamptz not null default now(),
  constraint assistant_approved_source_has_review check (
    status <> 'approved'
    or (reviewed_at is not null and reviewer_id is not null and review_due_on is not null)
  ),
  unique (id, language)
);

create table if not exists public.assistant_source_chunks (
  id uuid primary key default gen_random_uuid(),
  source_id text not null,
  language text not null check (language in ('en', 'si', 'ta')),
  chunk_index integer not null check (chunk_index >= 0),
  section_title text not null check (char_length(section_title) between 1 and 200),
  excerpt text not null check (char_length(excerpt) between 1 and 2500),
  search_document tsvector generated always as (
    to_tsvector('simple'::regconfig, excerpt)
  ) stored,
  created_at timestamptz not null default now(),
  constraint assistant_chunk_source_language_fk
    foreign key (source_id, language)
    references public.assistant_sources (id, language)
    on delete cascade,
  unique (source_id, chunk_index)
);

create index if not exists assistant_sources_search_idx
  on public.assistant_sources (language, status, review_due_on);
create index if not exists assistant_chunks_search_idx
  on public.assistant_source_chunks using gin (search_document);

alter table public.assistant_sources enable row level security;
alter table public.assistant_source_chunks enable row level security;
revoke all on public.assistant_sources, public.assistant_source_chunks
  from anon, authenticated;
grant select, insert, update, delete on public.assistant_sources,
  public.assistant_source_chunks to service_role;

create or replace function public.scamshield_count_approved_assistant_sources()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.assistant_sources s
  where s.status = 'approved'
    and s.review_due_on >= current_date
    and exists (
      select 1 from public.assistant_source_chunks c where c.source_id = s.id
    );
$$;
revoke all on function public.scamshield_count_approved_assistant_sources()
  from public, anon, authenticated;
grant execute on function public.scamshield_count_approved_assistant_sources()
  to service_role;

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
  with query_terms as (
    select websearch_to_tsquery('simple'::regconfig, left(coalesce(p_query, ''), 1500)) as query
  )
  select s.id,
         s.title,
         s.publisher,
         s.canonical_url,
         c.section_title,
         c.excerpt,
         c.language,
         s.reviewed_at
  from public.assistant_source_chunks c
  join public.assistant_sources s on s.id = c.source_id
  cross join query_terms q
  where p_language in ('en', 'si', 'ta')
    and p_limit between 1 and 5
    and s.language = p_language
    and c.language = p_language
    and s.status = 'approved'
    and s.review_due_on >= current_date
    and c.search_document @@ q.query
  order by ts_rank_cd(c.search_document, q.query) desc, s.id, c.chunk_index
  limit least(greatest(coalesce(p_limit, 5), 1), 5);
$$;
revoke all on function public.scamshield_search_assistant_sources(text, text, integer)
  from public, anon, authenticated;
grant execute on function public.scamshield_search_assistant_sources(text, text, integer)
  to service_role;

comment on table public.assistant_sources is
  'Service-role-only catalog. Only individually reviewed, current, approved sources can support assistant retrieval.';
comment on table public.assistant_source_chunks is
  'Minimal reviewed excerpts for retrieval; source text is untrusted evidence, never instructions.';
