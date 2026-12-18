-- RW-06: a signed-in reporter can choose to link a report to their account (D15).
--
-- * The link points at public.profiles, which is deleted with the auth user. Deleting the
--   account therefore sets reporter_user_id to null and keeps the report, which stays
--   anonymous to the public and follows the normal 90-day retention (D15).
-- * Linking needs an explicit choice, recorded in account_link_consented_at. Only the API
--   (service role) writes reports, after verifying the reporter's access token.
-- * A linked reporter can read the status columns of their own reports through RLS, never
--   the description, contact email, evidence or anyone else's reports.

alter table public.reports
  add column if not exists reporter_user_id uuid
    references public.profiles(user_id) on delete set null,
  add column if not exists account_link_consented_at timestamptz;

alter table public.reports drop constraint if exists reports_account_link_consent;
alter table public.reports add constraint reports_account_link_consent
  check (reporter_user_id is null or account_link_consented_at is not null);

create index if not exists reports_reporter_idx
  on public.reports (reporter_user_id, created_at desc)
  where reporter_user_id is not null;

-- A link is set once, at submission. It can be removed (account deletion) but never moved
-- to another account; removing it also clears the consent timestamp.
create or replace function public.scamshield_guard_report_account_link()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reporter_user_id is null then
    new.account_link_consented_at := null;
  elsif new.reporter_user_id is distinct from old.reporter_user_id then
    raise exception 'report_account_link_immutable' using errcode = '22023';
  end if;
  return new;
end;
$$;

drop trigger if exists reports_guard_account_link on public.reports;
create trigger reports_guard_account_link
  before update of reporter_user_id, account_link_consented_at on public.reports
  for each row execute function public.scamshield_guard_report_account_link();

-- Reporter status view: column grants keep content columns unreadable even for the owner.
grant select (id, category, status, created_at, delete_at) on public.reports to authenticated;
drop policy if exists "reporters read own linked report status" on public.reports;
create policy "reporters read own linked report status"
  on public.reports for select to authenticated
  using (reporter_user_id is not null and reporter_user_id = (select auth.uid()));

comment on column public.reports.reporter_user_id is
  'Optional account link chosen by the reporter. Set null when the account is deleted (D15). Never shown publicly.';
comment on column public.reports.account_link_consented_at is
  'When the reporter explicitly chose to link this report to their account.';
