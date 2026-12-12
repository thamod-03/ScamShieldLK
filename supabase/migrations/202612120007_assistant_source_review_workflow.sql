-- F-06: source catalog changes happen through reviewer-checked, audited RPCs.
create table if not exists public.assistant_source_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.assistant_sources
  add column if not exists submitted_by uuid;

create table if not exists public.assistant_source_review_events (
  id uuid primary key default gen_random_uuid(),
  source_id text not null,
  language text not null check (language in ('en', 'si', 'ta')),
  reviewer_id uuid not null,
  action text not null check (action in ('approve', 'reject', 'revoke')),
  reason text not null check (
    reason in ('content_verified', 'unverified_or_out_of_scope', 'outdated_or_changed')
  ),
  from_status text not null check (from_status in ('proposed', 'approved', 'revoked')),
  to_status text not null check (to_status in ('proposed', 'approved', 'revoked')),
  created_at timestamptz not null default now()
);

alter table public.assistant_source_reviewers enable row level security;
alter table public.assistant_source_review_events enable row level security;

-- Even the API service role cannot change source tables directly. It can only
-- execute the SECURITY DEFINER RPCs below after FastAPI verifies the reviewer.
revoke all on public.assistant_sources, public.assistant_source_chunks,
  public.assistant_source_reviewers, public.assistant_source_review_events
  from public, anon, authenticated, service_role;
grant select on public.assistant_source_review_events to service_role;

create or replace function public.scamshield_is_assistant_source_reviewer(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.assistant_source_reviewers r
    where r.user_id = p_user_id and r.enabled
  );
$$;
revoke all on function public.scamshield_is_assistant_source_reviewer(uuid)
  from public, anon, authenticated;
grant execute on function public.scamshield_is_assistant_source_reviewer(uuid)
  to service_role;

create or replace function public.scamshield_list_assistant_sources_for_review(
  p_reviewer_id uuid,
  p_status text default null,
  p_limit integer default 50
) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  if not public.scamshield_is_assistant_source_reviewer(p_reviewer_id) then
    raise exception 'assistant_source_reviewer_required' using errcode = '42501';
  end if;
  if (p_status is not null and p_status not in ('proposed', 'approved', 'revoked'))
     or p_limit is null or p_limit not between 1 and 10 then
    raise exception 'invalid_source_review_filter' using errcode = '22023';
  end if;

  select coalesce(jsonb_agg(to_jsonb(result_row) order by result_row.created_at desc), '[]'::jsonb)
    into v_result
    from (
      select s.id as source_id, s.publisher, s.title, s.canonical_url, s.language,
             s.publication_date, s.status, s.reviewed_at, s.reviewer_id,
             s.review_due_on, s.submitted_by, s.created_at,
             coalesce((
               select jsonb_agg(
                 jsonb_build_object(
                   'chunk_index', c.chunk_index,
                   'section_title', c.section_title,
                   'excerpt', c.excerpt
                 ) order by c.chunk_index
               )
               from public.assistant_source_chunks c
               where c.source_id = s.id and c.language = s.language
             ), '[]'::jsonb) as chunks
      from public.assistant_sources s
      where p_status is null or s.status = p_status
      order by s.created_at desc
      limit p_limit
    ) result_row;
  return v_result;
end;
$$;
revoke all on function public.scamshield_list_assistant_sources_for_review(uuid, text, integer)
  from public, anon, authenticated;
grant execute on function public.scamshield_list_assistant_sources_for_review(uuid, text, integer)
  to service_role;

create or replace function public.scamshield_propose_assistant_source(
  p_reviewer_id uuid,
  p_source_id text,
  p_publisher text,
  p_title text,
  p_canonical_url text,
  p_language text,
  p_publication_date date,
  p_chunks jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_exists boolean;
begin
  if not public.scamshield_is_assistant_source_reviewer(p_reviewer_id) then
    raise exception 'assistant_source_reviewer_required' using errcode = '42501';
  end if;
  if p_source_id is null or p_source_id !~ '^[A-Za-z0-9_-]{1,80}$'
     or p_publisher is null or char_length(btrim(p_publisher)) not between 1 and 160
     or p_title is null or char_length(btrim(p_title)) not between 1 and 200
     or p_canonical_url is null or char_length(p_canonical_url) > 2048
     or p_canonical_url !~ '^https://[^[:space:]]+$'
     or p_language is null or p_language not in ('en', 'si', 'ta') then
    raise exception 'invalid_assistant_source' using errcode = '22023';
  end if;
  if p_chunks is null or jsonb_typeof(p_chunks) <> 'array' then
    raise exception 'invalid_assistant_source_chunks' using errcode = '22023';
  end if;
  if jsonb_array_length(p_chunks) not between 1 and 30 then
    raise exception 'invalid_assistant_source_chunks' using errcode = '22023';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_chunks) as chunk(value)
    where jsonb_typeof(chunk.value) <> 'object'
       or char_length(btrim(coalesce(chunk.value ->> 'section_title', ''))) not between 1 and 200
       or char_length(btrim(coalesce(chunk.value ->> 'excerpt', ''))) not between 1 and 2500
  ) then
    raise exception 'invalid_assistant_source_chunks' using errcode = '22023';
  end if;

  select s.status into v_status
    from public.assistant_sources s
    where s.id = p_source_id
    for update;
  v_exists := found;
  if v_exists and v_status = 'approved' then
    raise exception 'approved_source_must_be_revoked_before_edit' using errcode = 'P0001';
  end if;
  if v_exists and exists (
    select 1 from public.assistant_sources s
    where s.id = p_source_id and s.language <> p_language
  ) then
    raise exception 'source_language_is_immutable' using errcode = '22023';
  end if;

  if v_exists then
    update public.assistant_sources
      set publisher = btrim(p_publisher),
          title = btrim(p_title),
          canonical_url = btrim(p_canonical_url),
          publication_date = p_publication_date,
          status = 'proposed',
          reviewed_at = null,
          reviewer_id = null,
          review_due_on = null,
          submitted_by = p_reviewer_id
      where id = p_source_id;
  else
    insert into public.assistant_sources(
      id, publisher, title, canonical_url, language, publication_date,
      status, reviewed_at, reviewer_id, review_due_on, submitted_by
    ) values (
      p_source_id, btrim(p_publisher), btrim(p_title), btrim(p_canonical_url),
      p_language, p_publication_date, 'proposed', null, null, null, p_reviewer_id
    );
  end if;

  delete from public.assistant_source_chunks where source_id = p_source_id;
  insert into public.assistant_source_chunks(
    source_id, language, chunk_index, section_title, excerpt
  )
  select p_source_id, p_language, (chunk.ordinality - 1)::integer,
         btrim(chunk.value ->> 'section_title'), btrim(chunk.value ->> 'excerpt')
  from jsonb_array_elements(p_chunks) with ordinality as chunk(value, ordinality);

  return jsonb_build_object('source_id', p_source_id, 'status', 'proposed');
end;
$$;
revoke all on function public.scamshield_propose_assistant_source(uuid, text, text, text, text, text, date, jsonb)
  from public, anon, authenticated;
grant execute on function public.scamshield_propose_assistant_source(uuid, text, text, text, text, text, date, jsonb)
  to service_role;

create or replace function public.scamshield_review_assistant_source(
  p_reviewer_id uuid,
  p_source_id text,
  p_action text,
  p_reason text,
  p_review_due_on date default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_source public.assistant_sources%rowtype;
  v_target_status text;
begin
  if not public.scamshield_is_assistant_source_reviewer(p_reviewer_id) then
    raise exception 'assistant_source_reviewer_required' using errcode = '42501';
  end if;
  if p_action is null or p_action not in ('approve', 'reject', 'revoke')
     or p_reason is null or p_reason not in (
       'content_verified', 'unverified_or_out_of_scope', 'outdated_or_changed'
     ) then
    raise exception 'invalid_assistant_source_decision' using errcode = '22023';
  end if;
  if (p_action = 'approve' and (
        p_reason <> 'content_verified'
        or p_review_due_on is null
        or p_review_due_on <= current_date
        or p_review_due_on > current_date + 365
      ))
     or (p_action = 'reject' and (
        p_reason <> 'unverified_or_out_of_scope' or p_review_due_on is not null
      ))
     or (p_action = 'revoke' and (
        p_reason not in ('unverified_or_out_of_scope', 'outdated_or_changed')
        or p_review_due_on is not null
      )) then
    raise exception 'invalid_assistant_source_decision' using errcode = '22023';
  end if;

  select * into v_source
    from public.assistant_sources
    where id = p_source_id
    for update;
  if not found then
    raise exception 'assistant_source_not_found' using errcode = 'P0002';
  end if;
  if (p_action in ('approve', 'reject') and v_source.status <> 'proposed')
     or (p_action = 'revoke' and v_source.status <> 'approved') then
    raise exception 'assistant_source_state_conflict' using errcode = 'P0002';
  end if;
  if p_action = 'approve' and not exists (
    select 1 from public.assistant_source_chunks c
    where c.source_id = p_source_id and c.language = v_source.language
  ) then
    raise exception 'assistant_source_has_no_excerpts' using errcode = '22023';
  end if;

  v_target_status := case when p_action = 'approve' then 'approved' else 'revoked' end;
  update public.assistant_sources
    set status = v_target_status,
        reviewed_at = now(),
        reviewer_id = p_reviewer_id,
        review_due_on = case when p_action = 'approve' then p_review_due_on else null end
    where id = p_source_id;
  insert into public.assistant_source_review_events(
    source_id, language, reviewer_id, action, reason, from_status, to_status
  ) values (
    p_source_id, v_source.language, p_reviewer_id, p_action, p_reason,
    v_source.status, v_target_status
  );

  return jsonb_build_object(
    'source_id', p_source_id,
    'action', p_action,
    'status', v_target_status
  );
end;
$$;
revoke all on function public.scamshield_review_assistant_source(uuid, text, text, text, date)
  from public, anon, authenticated;
grant execute on function public.scamshield_review_assistant_source(uuid, text, text, text, date)
  to service_role;

comment on table public.assistant_source_review_events is
  'Append-only audit of source approval decisions; contains no source excerpt text.';
