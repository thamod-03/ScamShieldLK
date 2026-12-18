# Data model and ScamRadar moderation

This document describes a proposed model. Do not create persistent storage until the corresponding feature needs it and its consent, retention, deletion, access, and RLS rules are defined.

## Candidate entities

- `profiles` (implemented in `202612130015_account_usernames.sql`): the account's pseudonymous username only (3–20 lowercase letters, digits or underscores, at least one letter, no staff/official-looking words). Owner-readable under RLS; written only by the sign-up trigger and `set_username()`; deleted with the account. Moderators see a reporter's username, never their email, for reports the reporter chose to link to their account (RW-06). Usernames must never appear on public alerts or pages. Never banking information.
- `analysis_sessions`: outcome metadata and consent state; raw message/image content is not retained by default.
- `reports`: private intake fields, category, approximate district, language, date, consent, status, and private evidence reference. Optional account link (RW-06, migration `202612180019`): `reporter_user_id` references `profiles` with `on delete set null` and `account_link_consented_at` records the explicit choice. Anonymous is the default; the API links only when the reporter ticks the box and sends a valid access token, and the account has a username. Deleting the account removes the link and the consent time and keeps the report, which stays anonymous to the public and follows the normal 90-day retention (D15). A link cannot be added later or moved. The reporter can read only `id`, `category`, `status`, `created_at` and `delete_at` of their own linked reports (RLS plus column grants), shown on `/account` as Received, In review, Included in an alert or Closed. Usernames never appear in alerts, the public feed or district totals.
- `moderation_events`: report ID, reviewer role/ID, timestamp, decision, redaction/action summary, and reason; do not duplicate sensitive content.
- `alerts`: approved anonymized public summaries and carefully bounded aggregate counts.
- `assistant_sources` / `assistant_source_chunks`: service-role-only source metadata and excerpts. Retrieval includes only approved records whose review date has not expired, and matches the requested language exactly. No source candidates are seeded before human approval.
- `lessons` / `scenarios`: reviewed learning content and fictional safe simulation data.
- `academy_progress`: optional lesson completion markers only, linked to the signed-in user after explicit consent; no quiz answers or scores. Delete on user request or account deletion.
- `assistant_feedback`: rating and coarse feedback category; no full prompt by default.

## Report state machine

```text
submitted → triage → needs_redaction | duplicate_candidate | rejected
needs_redaction → triage
duplicate_candidate → triage (after review) | rejected
any open status → rejected with duplicate_of (confirmed duplicate link, RW-21)
triage → approved_for_publication (single-report approval, RW-21) → published → corrected/withdrawn
approved_for_publication → triage (undo approval)
```

Only authorized moderators can transition to `approved_for_publication` or `published`. Reports marked `duplicate_candidate` cannot be included in an alert until a moderator explicitly reviews them as distinct and returns them to triage; a dedicated audit reason records this decision, and the publication RPC independently enforces eligible states. Approval (`approved_for_publication`) is a per-report review step allowed only from `triage` with the `summary_reviewed` reason; it publishes nothing. A moderator can also close a report as a confirmed repeat of another open or published report in the same category (`scamshield_link_duplicate_report`, after an explicit confirmation): the report becomes `rejected`, `reports.duplicate_of` records the original, the audit reason is `duplicate_confirmed`, and it can never be counted in an alert. Require a deliberate confirmation before publication and record an audit event for every decision. Reporters should see only their own report status when authenticated; public users see only approved alerts.

## Public alert contract

An alert contains a broad category, approximate district (never exact location), date range, approved anonymized pattern summary, report count (at least three grouped reports), moderation status, and last-reviewed/updated date. Every public surface must clarify that counts are community submissions, not verified victim totals. Public district totals are sums of published alerts only and are withheld under 3. Moderator trend counts (rising categories and category-and-district pairs) are internal triage aids, not public statistics.

The public summary must not include raw message text, names, private contact details, bank/account data, exact addresses, unreviewed accusations, or a link to malicious content.

## Database controls

- Use least-privilege roles and RLS for all user-owned and moderator-only tables.
- Do not trust client-supplied `user_id`, role, moderation state, or published status.
- Store uploaded evidence in private buckets with short-lived access, random object keys, and retention/deletion policies.
- Keep sources and public lessons reviewable with ownership and version history.
- Add indexes only to actual query patterns; prevent reports or alerts from becoming an open text-search index of sensitive content.

## ScamRadar private report retention

F-09 stores submitted reports only after the reporter acknowledges private moderation storage. Private report details and evidence are removed from active storage after 90 days unless they back a moderator-approved published summary. Evidence objects are deleted through the Storage API by the authenticated retention job before the database cleanup removes report rows; the external scheduler and secret token must be configured before intake. The daily `pg_cron` cleanup defers deletion while that summary remains published; if it is withdrawn, the expired report is deleted at the next cleanup. Database backups may retain an earlier copy until their separately configured retention expiry; the reporter is told about this before submission, and the backup schedule and access controls must be reviewed before production intake. The anonymized alert remains a separate record and must not copy raw descriptions, follow-up email addresses, or evidence. Follow-up contact consent is separate and optional.

F-10 retains a minimal moderation audit after private report deletion: opaque report ID, moderator ID, fixed action/reason codes, status transition, and timestamp. It contains no submitted description, contact detail, evidence, or public-summary copy. This audit retention is separate from the 90-day retention of private report details.

Public-alert corrections and withdrawals have a separate append-only audit record with the alert ID, verified moderator, fixed action/reason, status transition, and timestamp. It does not retain either summary text or private report details. Database privileges prevent the API service role from updating or deleting either moderation audit table; reviewed `SECURITY DEFINER` RPCs append events.
