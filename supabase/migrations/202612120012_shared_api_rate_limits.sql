-- Shared, privacy-minimized fixed-window limits for horizontally scaled API workers.
create table public.api_rate_limit_buckets (
  scope text not null check (scope in (
    'analysis_llm', 'assistant', 'assistant_feedback', 'report', 'screenshot', 'academy_progress', 'auth_hs256', 'auth_account_delete', 'moderation_evidence'
  )),
  key_hash text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  hit_count integer not null check (hit_count > 0),
  expires_at timestamptz not null,
  primary key (scope, key_hash, window_started_at)
);

alter table public.api_rate_limit_buckets enable row level security;
revoke all on public.api_rate_limit_buckets from public, anon, authenticated, service_role;

create or replace function public.scamshield_consume_rate_limit(
  p_key_hash text,
  p_scope text,
  p_limit integer,
  p_window_seconds integer default 60
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_window_start timestamptz;
  v_hit_count integer;
  v_retry_after integer;
begin
  if p_key_hash is null or p_key_hash !~ '^[0-9a-f]{64}$'
     or p_scope is null or p_scope not in (
       'analysis_llm', 'assistant', 'assistant_feedback', 'report', 'screenshot', 'academy_progress', 'auth_hs256', 'auth_account_delete', 'moderation_evidence'
     )
     or p_limit is null or p_limit < 1 or p_limit > 120
     or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 3600 then
    raise exception 'invalid_rate_limit_request' using errcode = '22023';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds
  );

  insert into public.api_rate_limit_buckets as current_bucket (
    scope, key_hash, window_started_at, hit_count, expires_at
  ) values (
    p_scope,
    p_key_hash,
    v_window_start,
    1,
    v_window_start + make_interval(secs => p_window_seconds + 3600)
  )
  on conflict (scope, key_hash, window_started_at) do update
    set hit_count = least(current_bucket.hit_count + 1, p_limit + 1)
  returning hit_count into v_hit_count;

  v_retry_after := greatest(1, ceil(extract(epoch from (
    v_window_start + make_interval(secs => p_window_seconds) - v_now
  )))::integer);

  return jsonb_build_object(
    'allowed', v_hit_count <= p_limit,
    'retry_after', v_retry_after
  );
end;
$$;

revoke all on function public.scamshield_consume_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.scamshield_consume_rate_limit(text, text, integer, integer)
  to service_role;

select cron.schedule(
  'scamshield-prune-api-rate-limits',
  '*/10 * * * *',
  $$delete from public.api_rate_limit_buckets where expires_at <= now()$$
);
