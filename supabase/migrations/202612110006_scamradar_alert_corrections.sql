-- F-10 follow-up: moderator-reviewed public summary correction and withdrawal.
create table if not exists public.alert_moderation_events (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.alerts(id),
  moderator_id uuid not null,
  action text not null check (action in ('correct_summary', 'withdraw')),
  reason text not null check (reason in (
    'verified_correction', 'privacy_concern', 'outdated_information', 'other_policy'
  )),
  from_status text not null check (from_status in ('published', 'withdrawn')),
  to_status text not null check (to_status in ('published', 'withdrawn')),
  created_at timestamptz not null default now()
);

alter table public.alert_moderation_events enable row level security;
revoke all on public.alert_moderation_events from anon, authenticated, service_role;
grant select on public.alert_moderation_events to service_role;
revoke insert, update, delete, truncate on public.moderation_events from service_role;

create or replace function public.scamshield_moderate_alert(
  p_alert_id uuid,
  p_moderator_id uuid,
  p_action text,
  p_reason text,
  p_expected_last_reviewed_at timestamptz,
  p_public_summary text default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_alert public.alerts%rowtype;
  v_summary text;
  v_target_status text;
begin
  if not public.scamshield_is_moderator(p_moderator_id) then
    raise exception 'moderator_required' using errcode = '42501';
  end if;
  if p_action is null or p_reason is null or p_expected_last_reviewed_at is null
     or p_action not in ('correct_summary', 'withdraw')
     or p_reason not in (
       'verified_correction', 'privacy_concern', 'outdated_information', 'other_policy'
     ) then
    raise exception 'invalid_alert_change' using errcode = '22023';
  end if;

  if p_action = 'correct_summary' then
    v_summary := btrim(coalesce(p_public_summary, ''));
    if char_length(v_summary) not between 1 and 500 then
      raise exception 'invalid_public_summary' using errcode = '22023';
    end if;
  elsif p_public_summary is not null then
    raise exception 'unexpected_public_summary' using errcode = '22023';
  end if;

  select * into v_alert from public.alerts where id = p_alert_id for update;
  if not found or v_alert.status <> 'published' then
    raise exception 'alert_not_public' using errcode = 'P0002';
  end if;
  if v_alert.last_reviewed_at is distinct from p_expected_last_reviewed_at then
    raise exception 'alert_state_changed' using errcode = 'P0002';
  end if;
  if p_action = 'correct_summary' and v_alert.public_summary = v_summary then
    raise exception 'alert_no_change' using errcode = '22023';
  end if;

  v_target_status := case when p_action = 'withdraw' then 'withdrawn' else 'published' end;
  update public.alerts
    set public_summary = case when p_action = 'correct_summary' then v_summary else public_summary end,
        status = v_target_status,
        last_reviewed_at = now()
    where id = p_alert_id;

  insert into public.alert_moderation_events(
    alert_id, moderator_id, action, reason, from_status, to_status
  ) values (
    p_alert_id, p_moderator_id, p_action, p_reason, v_alert.status, v_target_status
  );

  return jsonb_build_object(
    'alert_id', p_alert_id,
    'action', p_action,
    'status', v_target_status
  );
end;
$$;

revoke all on function public.scamshield_moderate_alert(uuid, uuid, text, text, timestamptz, text)
  from public, anon, authenticated;
grant execute on function public.scamshield_moderate_alert(uuid, uuid, text, text, timestamptz, text)
  to service_role;

comment on table public.alert_moderation_events is
  'Minimal audit of public alert corrections and withdrawals; does not copy summary text or report details.';
