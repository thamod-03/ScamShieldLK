-- F-09 ScamRadar: private reports expire after 90 days; public alerts are separate records.
create extension if not exists pg_cron with schema pg_catalog;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'bank_impersonation', 'fake_job', 'investment', 'delivery_fee', 'prize', 'phishing', 'other'
  )),
  encounter_channel text not null check (encounter_channel in (
    'sms', 'phone_call', 'messaging_app', 'social_media', 'email', 'website', 'other'
  )),
  district text check (district is null or district in (
    'ampara', 'anuradhapura', 'badulla', 'batticaloa', 'colombo', 'galle', 'gampaha',
    'hambantota', 'jaffna', 'kalutara', 'kandy', 'kegalle', 'kilinochchi', 'kurunegala',
    'mannar', 'matale', 'matara', 'monaragala', 'mullaitivu', 'nuwara_eliya',
    'polonnaruwa', 'puttalam', 'ratnapura', 'trincomalee', 'vavuniya'
  )),
  occurred_on date not null check (occurred_on <= (now() at time zone 'Asia/Colombo')::date),
  language text not null check (language in ('en', 'si', 'ta')),
  description text check (description is null or char_length(description) <= 1500),
  follow_up_consent boolean not null default false,
  follow_up_email text,
  retention_acknowledged boolean not null check (retention_acknowledged),
  status text not null default 'submitted' check (status in (
    'submitted', 'triage', 'needs_redaction', 'duplicate_candidate', 'rejected',
    'approved_for_publication', 'published'
  )),
  created_at timestamptz not null default now(),
  delete_at timestamptz not null default (now() + interval '90 days'),
  constraint reports_follow_up_consent_pair check (
    (follow_up_consent and follow_up_email is not null)
    or (not follow_up_consent and follow_up_email is null)
  ),
  constraint reports_delete_within_90_days check (
    delete_at > created_at and delete_at <= created_at + interval '90 days'
  )
);

create index if not exists reports_expiry_idx on public.reports (delete_at);
create index if not exists reports_triage_idx on public.reports (status, created_at);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'bank_impersonation', 'fake_job', 'investment', 'delivery_fee', 'prize', 'phishing', 'other'
  )),
  district text check (district is null or district in (
    'ampara', 'anuradhapura', 'badulla', 'batticaloa', 'colombo', 'galle', 'gampaha',
    'hambantota', 'jaffna', 'kalutara', 'kandy', 'kegalle', 'kilinochchi', 'kurunegala',
    'mannar', 'matale', 'matara', 'monaragala', 'mullaitivu', 'nuwara_eliya',
    'polonnaruwa', 'puttalam', 'ratnapura', 'trincomalee', 'vavuniya'
  )),
  first_seen date not null,
  last_seen date not null check (last_seen >= first_seen),
  report_count integer not null check (report_count >= 0),
  public_summary text not null check (char_length(public_summary) between 1 and 500),
  language text not null check (language in ('en', 'si', 'ta')),
  status text not null default 'draft' check (status in ('draft', 'review', 'published', 'withdrawn')),
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint alerts_publication_review check (
    status <> 'published' or (report_count >= 3 and last_reviewed_at is not null)
  )
);

alter table public.reports enable row level security;
alter table public.alerts enable row level security;

-- No direct anonymous or authenticated access to private report data. FastAPI uses
-- its server-only service-role key after validating and rate-limiting each request.
revoke all on public.reports from anon, authenticated;
revoke all on public.alerts from anon, authenticated;
grant select (id, status, category, district, first_seen, last_seen, report_count,
  public_summary, language, last_reviewed_at) on public.alerts to anon, authenticated;
create policy "public can read published ScamRadar alerts"
  on public.alerts for select to anon, authenticated using (status = 'published');

-- Delete private report details daily at 02:17 UTC. Public alert records have
-- their own lifecycle and do not contain a copy of the private report text/contact.
select cron.schedule(
  'scamshield-delete-expired-reports',
  '17 2 * * *',
  $job$delete from public.reports where delete_at <= now();$job$
);
