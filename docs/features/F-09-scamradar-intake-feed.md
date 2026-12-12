# F-09: ScamRadar report intake and public feed

## User outcome

People in Sri Lanka can submit a suspicious pattern without creating an account, understand how private report details are handled, and browse only moderator-approved anonymized summaries.

## Included

- Public ScamRadar feed with category, approximate district, date range, language, and report-count filters.
- Anonymous-first report intake with separate, optional follow-up contact consent.
- One optional screenshot/photo attachment, normalized server-side and stored in a private bucket for moderator review only.
- Private storage for report details; never publish the original description or evidence.
- Moderated, anonymized public alert records only. Public counts are explicitly community submissions, not verified victim totals.
- Honest configured/unavailable, empty, loading, validation, and submission states.
- A server-controlled intake switch that defaults off; the report form stays unavailable until the API confirms intake is enabled.

## Excluded

- Moderator review and publication controls (F-10).
- Automated PII redaction, AI category/duplicate suggestions, and direct URL fetching.
- Collecting bank credentials, OTPs, PINs, payment credentials, or other people's contact details.
- Anonymous follow-up. Follow-up requires a separate contact field and explicit consent.

## Data and API contract

- `POST /api/v1/reports` accepts category, encountered channel, approximate district, occurrence date, language, optional free-text description, optional one-image evidence encoded in the bounded request, and separate consent choices. It never accepts or trusts a client-supplied owner, evidence path, status, public summary, or moderation decision.
- `GET /api/v1/radar/availability` returns only `intake_enabled`. It is uncached and becomes true only when the operator switch is enabled, Supabase URL/service-role credentials are configured, and a 32-character retention-job token is set. The POST route independently enforces the same readiness gate with HTTP 503 otherwise.
- Report descriptions have a strict size limit and are treated as hostile text. Do not log request bodies or include them in exception details.
- Evidence accepts one JPEG, PNG, or WebP image up to 5 MiB and 16 megapixels. FastAPI verifies decoded format, strips metadata, converts it to PNG, uses a server-generated object path, and sends it only to the private `report-evidence` bucket. The API returns no evidence path or URL in the public receipt/feed.
- Consent to contact is independent from consent to retain a report for analysis. The report is never automatically public.
- A successful response returns an opaque report reference and an under-review status, without echoing submitted text or contact details.
- `GET /api/v1/alerts` reads only records explicitly approved and published by a moderator, and only after at least three reports have been grouped. It returns approved public fields and supports bounded filters. It never returns report rows, evidence, contact fields, or moderation notes.
- When storage is unavailable, report submission fails explicitly and the UI preserves no false success state. The public feed shows an unavailable state, not fabricated alerts.
- Moderators can request a 60-second signed URL only after bearer-token and database-role verification. The report row stores only the private object path; the signed URL is never persisted or included in audit events.
- Intake remains closed by default in every environment. Enable `SCAMSHIELD_RADAR_INTAKE_ENABLED=true` only after the ordered migrations, moderator provisioning, privacy/retention disclosures, backup plan, and operational checks are complete. The UI hides the form while checking/unavailable/closed; the API remains authoritative if availability changes during submission.

## Security and privacy requirements

- Apply request-size limits, strict enum/date validation, abuse throttling, and generic server errors.
- Private report details are deleted from the active database after 90 days unless the report backs a moderator-approved published summary. The scheduled cleanup defers deletion only while that summary remains published; withdrawal makes the expired report eligible for the next cleanup. Database backups can retain earlier copies until their separately configured expiry, which is disclosed in the intake acknowledgement. Keep the approved anonymized summary separate from raw descriptions, follow-up contact, and evidence.
- Evidence objects follow the same private-report lifecycle. The daily FastAPI retention cleanup deletes expired objects through the Supabase Storage API before clearing their database references; the database cleanup job deletes the report row afterward. Evidence that supports a still-published alert remains private until that alert is withdrawn. An external scheduler and `SCAMSHIELD_RETENTION_JOB_TOKEN` are mandatory before enabling intake; SQL must never delete rows from `storage.objects` directly.
- Store only data needed for triage. Keep any contact detail separate from the report description and expose it only to authorized moderators when contact consent is true.
- Keep RLS enabled. Anonymous callers cannot read private reports or write publication/moderation fields. Privileged database credentials stay in FastAPI server configuration.
- Public alert summaries are separate records, manually approved, and contain no direct identifiers, exact location, raw text, evidence, or unverified allegations.
- Never fetch submitted URLs. Do not render descriptions as HTML or trusted Markdown.

## Acceptance criteria

- Signed-out users can open `/radar` and `/radar/report`.
- Feed filters are accessible and affect the request; unapproved data cannot appear in the response.
- Report input is validated in FastAPI, and optional contact consent is distinct from analysis-retention consent.
- Successful submission has an honest receipt state; unavailable storage and invalid inputs have clear recovery guidance.
- The success receipt tells reporters not to confront or contact suspected people, to keep messages and transaction references, and to contact their bank through an official channel after sharing banking information or sending money.
- With intake disabled, the form is not rendered and direct API submissions return 503; enabling intake requires an explicit server configuration change.
- Valid evidence is private, metadata-stripped, linked only to its report, absent from public responses and AI/provider calls, and deleted through the Storage API after the report becomes eligible for retention cleanup.
- The moderator evidence endpoint rejects unauthenticated/non-moderator callers and returns only a short-lived signed URL for a retained report attachment.
- All user-facing strings exist in English, Sinhala, and Tamil; draft translations remain visibly identified for review.
- District names in the feed filters, submitted-report form, and public alerts use the Department of Census and Statistics' Statistical Handbook 2026 English/Sinhala/Tamil spellings; fluent review remains part of the broader localization gate.
- No fake alerts, fake report counts, raw-report publication, or unsupported moderation claims appear.
- Database migration, RLS, retention enforcement, API contract, frontend states, and status documentation are reviewed together.

## External decision needed

Approved anonymized public summaries have a separate lifecycle and never retain private report text, contact details, or evidence by default.

## Dependencies and follow-up

- Supabase project and FastAPI server credentials are needed to exercise a configured database integration.
- Apply `202612120013_private_report_evidence.sql` after `202612120012_shared_api_rate_limits.sql`; it adds the private evidence bucket, pending-upload state, cleanup RPC, and Storage access restrictions.
- F-10 adds the moderator queue, redaction review, duplicate grouping, audit history, and explicit publication confirmation.
- Verified official contact links and fluent Sinhala/Tamil safety copy remain release requirements.
