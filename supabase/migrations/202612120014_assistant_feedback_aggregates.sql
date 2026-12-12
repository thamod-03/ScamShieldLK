-- Record optional Assistant answer feedback as privacy-minimized daily aggregates.
create table public.assistant_feedback_daily (
  feedback_day date not null default current_date,
  language text not null check (language in ('en', 'si', 'ta')),
  helpful boolean not null,
  response_count integer not null default 1 check (response_count between 1 and 1000000),
  primary key (feedback_day, language, helpful)
);

alter table public.assistant_feedback_daily enable row level security;
revoke all on public.assistant_feedback_daily from public, anon, authenticated, service_role;

create or replace function public.scamshield_record_assistant_feedback(
  p_language text,
  p_helpful boolean
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_language is null or p_language not in ('en', 'si', 'ta') or p_helpful is null then
    raise exception 'invalid_assistant_feedback' using errcode = '22023';
  end if;

  insert into public.assistant_feedback_daily as current_feedback (
    feedback_day, language, helpful, response_count
  )
  values (current_date, p_language, p_helpful, 1)
  on conflict (feedback_day, language, helpful) do update
    set response_count = least(current_feedback.response_count + 1, 1000000);
  return true;
end;
$$;
revoke all on function public.scamshield_record_assistant_feedback(text, boolean)
  from public, anon, authenticated;
grant execute on function public.scamshield_record_assistant_feedback(text, boolean)
  to service_role;

select cron.schedule(
  'scamshield-prune-assistant-feedback',
  '31 3 * * *',
  $$delete from public.assistant_feedback_daily where feedback_day < current_date - 180$$
);

comment on table public.assistant_feedback_daily is
  'Optional helpfulness feedback in daily language/rating aggregates only; no question, answer, source, user, or IP data.';
