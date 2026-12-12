# F-10: ScamRadar moderation and publication

## User outcome

Authorized reviewers can triage private submissions, prepare a safe anonymized pattern summary, group at least three reports, and publish only after an explicit confirmation. Public users never receive raw reports or moderator notes.

## Scope of this slice

- FastAPI moderator queue and decision endpoints.
- Moderator authorization from a database-managed allowlist, checked on every request.
- Append-only decision audit entries that do not copy report text or contact details.
- Atomic database publication of one approved summary linked to at least three eligible reports.
- A migration that denies direct browser access and limits privileged RPC execution to the server role.
- A public-summary preview and a confirmation that is invalidated whenever the selected reports or public fields change.
- A separate published-alert workspace lets an authorized moderator correct a public summary or withdraw an alert after a fresh explicit confirmation.
- A read-only, role-gated audit view combines recent report decisions and public-alert corrections/withdrawals without returning report or summary text.
- A moderator-only analytics endpoint returns 30-day category/status totals and a 14-day daily trend, computed in the database from reports still within their private retention window. It returns no descriptions, contacts, or report IDs.

## Workflow and contracts

- Queue returns only active report fields needed for review. Private description and follow-up email are returned only after moderator authorization; follow-up email is omitted unless contact consent is true. The moderator UI flags likely emails, phone-like numbers, long digit sequences, or URLs in descriptions and can create an in-memory summary draft with these common patterns replaced. This heuristic can miss personal information; moderators must review and edit the draft before publication.
- The moderator queue includes advisory possible-duplicate pairs when category, channel, approximate district, language, date window, and token overlap align. Common emails, phone-like numbers, URLs, and long digit runs are removed before comparing wording. The response contains only paired report IDs, no text or score; candidates are not confirmed duplicates and require human review. No model provider is called and no comparison is persisted.
- Triage actions are `triage`, `needs_redaction`, `duplicate_candidate`, and `rejected`; each records the authenticated reviewer, previous/new state, and a fixed reason code (free-text audit notes are excluded to avoid copying PII).
- Publication takes 3–50 report IDs, an approved category, approximate district, date range, language, an explicit confirmation, and exact public summary. It cannot accept a report count from the client. The database checks eligibility, calculates the count, links the reports, writes audit records, inserts the alert, and changes report status in one transaction.
- Public summary is plain text only and must be reviewed for identifiers and allegations. The UI warns on likely email addresses, phone-like numbers, long digit sequences, and URLs. It can seed an editable summary draft from a private description after replacing those common patterns locally. FastAPI repeats the check before publication or correction, returning only generic pattern labels without echoing matched text. The heuristic is not proof of safety; the human reviewer remains responsible for redaction and approval.
- Private report details are deleted from the active database after 90 days unless linked to a moderator-approved published alert. The cleanup defers deletion only while the linked alert remains published; withdrawal makes expired report details eligible for the next cleanup. Database backups may retain earlier copies until their configured expiry, which is disclosed at intake.
- Reports marked `duplicate_candidate` are not eligible to count toward a public alert. A moderator must use the explicit “reviewed as distinct” action to return a candidate to triage. The RPC requires a dedicated audit reason, and publication independently enforces the eligible states.

## Security and privacy

- Provision moderator user IDs in `public.scamshield_moderators` via a reviewed administrative migration/operation. Do not infer moderator permission from user-editable metadata or frontend state.
- After a provisioned Supabase Auth account exists, an administrator can grant moderator access with a reviewed SQL operation: `insert into public.scamshield_moderators (user_id) values ('<auth-user-uuid>');`. Revoke access by setting `enabled = false`; do not add UUIDs from user-submitted forms.
- FastAPI validates the Supabase access token, then checks the allowlist using server-only database credentials on every request.
- Service-role access stays server-side. RLS denies direct access to private reports, moderator allowlist, and audit rows.
- RPC functions are not executable by `anon` or `authenticated`; only the FastAPI service role can call them after the application-level role check.
- Audit events contain opaque IDs, states, a fixed reason code, and timestamp; no report body, contact data, or summary copy. Minimal audit history remains after private report-content deletion.
- Published-alert changes use a locked database RPC, fixed reason codes, and a separate append-only audit table. Corrections update only the public summary; withdrawals switch the alert out of the public feed. Audit events do not retain summary text. Service-role grants cannot update or delete either moderation audit table.
- Do not include request bodies or private report fields in logs or errors.

## Acceptance criteria

- Unauthenticated and non-moderator requests cannot read the queue or record decisions.
- The queue never returns follow-up contact unless the reporter explicitly consented.
- All status changes have an audit event tied to a verified moderator UUID.
- Publishing fewer than three reports, already-published/rejected reports, or already-grouped reports fails atomically.
- Reports still marked as possible duplicates cannot contribute to a public report count; the database rejects them even if a client bypasses the UI.
- The alert count comes from the selected eligible reports, and the alert is visible publicly only after successful publication.
- Database publication requires every selected report to match the chosen category and derives/validates the published date range from those reports.
- Public alert API continues to return only published summaries and at least three grouped submissions.
- Only an allowlisted moderator can correct or withdraw a published alert. Repeating the action or changing an alert that is no longer published fails as a conflict.
- Only an allowlisted moderator can view recent audit events; the view contains a record kind, opaque target ID, moderator ID, fixed action/reason codes, status transition, and timestamp, but no private report details or summary copy.
- Only an allowlisted moderator can read ScamRadar analytics. Aggregates are bounded to the previous 30 days and private reports whose retention has not expired; daily buckets use Sri Lanka time and contain no text, contact details, or report identifiers.
- A correction requires a non-empty summary and explicit confirmation. Withdrawal requires explicit confirmation and removes the alert from public queries.
- Private report details are removed from the active database after 90 days unless they back an active published summary; withdrawal releases expired details for the next daily cleanup. Backup copies follow a separate retention period disclosed to the reporter.

## Dependencies and limits

- Apply the ordered F-09 migrations, including `202612110006_scamradar_alert_corrections.sql`.
- Apply `202612120009_exclude_duplicate_candidates_from_alerts.sql` and then `202612120010_explicit_duplicate_resolution.sql` after `202612120008_scamradar_published_report_retention.sql` to enforce duplicate-candidate exclusion and explicit resolution auditing.
- Apply `202612120011_scamradar_moderation_analytics.sql` after the duplicate-review migrations to add the database-authorized aggregate endpoint.
- Add moderator UUIDs only after provisioned Supabase accounts exist.
- Operational fluent-language/privacy review remains follow-up work.
- A server-side pattern check flags likely email addresses, phone-like numbers, long digit sequences, and URLs in a proposed public summary. It returns only generic pattern labels and never echoes matched text. The UI can seed an editable draft after locally replacing these common patterns. This check is a review aid, not proof that a summary is safe; moderators must still review and confirm every summary.
