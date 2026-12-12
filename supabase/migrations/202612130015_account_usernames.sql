-- Account usernames: a pseudonymous handle so features such as ScamRadar can refer to a
-- signed-in person without using their email address. Usernames are never shown on
-- public pages; they are only for the account owner and, in future, moderators.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_key unique (username),
  -- Lowercase letters, digits and underscores; 3 to 20 characters; at least one letter,
  -- so a phone number or other long number cannot be used as a username.
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$' and username ~ '[a-z]')
);

-- Names that could impersonate staff, moderators or official bodies. Keep in sync with
-- lib/auth/username.ts.
create or replace function public.is_reserved_username(candidate text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select exists (
    select 1
    from unnest(array['scamshield', 'admin', 'moderator', 'official', 'support', 'staff', 'police', 'cert', 'cbsl', 'bank', 'gov']) as reserved(word)
    where position(reserved.word in lower(candidate)) > 0
  );
$$;

alter table public.profiles
  add constraint profiles_username_not_reserved check (not public.is_reserved_username(username));

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;

create policy "Users read own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = user_id);

-- Writes go only through the trigger and set_username() below.

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := lower(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')));
begin
  -- Accounts created by an administrator may have no username; they can choose one later.
  if requested = '' then
    return new;
  end if;
  -- An invalid, reserved or taken username fails the insert, so sign-up fails and the
  -- form asks for a different name. The form checks availability first, so this is rare.
  insert into public.profiles (user_id, username) values (new.id, requested);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

-- Availability check for the sign-up form. Usernames are public handles, so revealing that
-- one is taken does not reveal any email address.
create or replace function public.username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lower(btrim(candidate)) ~ '^[a-z0-9_]{3,20}$'
    and lower(btrim(candidate)) ~ '[a-z]'
    and not public.is_reserved_username(candidate)
    and not exists (select 1 from public.profiles where username = lower(btrim(candidate)));
$$;

revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;

-- Lets a signed-in person choose or change their own username.
-- Returns 'saved', 'invalid', 'reserved', 'taken' or 'signed_out'.
create or replace function public.set_username(candidate text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested text := lower(btrim(coalesce(candidate, '')));
  caller uuid := auth.uid();
begin
  if caller is null then
    return 'signed_out';
  end if;
  if requested !~ '^[a-z0-9_]{3,20}$' or requested !~ '[a-z]' then
    return 'invalid';
  end if;
  if public.is_reserved_username(requested) then
    return 'reserved';
  end if;
  insert into public.profiles (user_id, username) values (caller, requested)
  on conflict (user_id) do update set username = excluded.username, updated_at = now();
  return 'saved';
exception
  when unique_violation then
    return 'taken';
end;
$$;

revoke all on function public.set_username(text) from public;
grant execute on function public.set_username(text) to authenticated;

comment on table public.profiles is
  'Pseudonymous account username only (no email, name or phone). Owner-readable; deleted with the account.';
