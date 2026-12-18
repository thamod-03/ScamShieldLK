-- Assistant source review: report "not found" and "state changed" as client errors.
--
-- scamshield_review_assistant_source raised both with SQLSTATE P0002, which PostgREST
-- returns as HTTP 500, so the API answered 503 "assistant_review_unavailable" instead of
-- 409 "assistant_source_state_conflict" (for example when two reviewers act on the same
-- source). 22023 maps to HTTP 400, which the API already turns into 409. The function body
-- is otherwise unchanged from 202612120007.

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
    raise exception 'assistant_source_not_found' using errcode = '22023';
  end if;
  if (p_action in ('approve', 'reject') and v_source.status <> 'proposed')
     or (p_action = 'revoke' and v_source.status <> 'approved') then
    raise exception 'assistant_source_state_conflict' using errcode = '22023';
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
