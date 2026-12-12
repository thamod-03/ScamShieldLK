-- Expand the allowed completion markers without rewriting the original migration.
alter table public.academy_progress
  drop constraint if exists academy_progress_lesson_slug_check;

alter table public.academy_progress
  add constraint academy_progress_lesson_slug_check
  check (lesson_slug in (
    'fake-job',
    'bank-impersonation',
    'delivery-fee',
    'investment-promise',
    'prize-fee',
    'phishing-link'
  ));
