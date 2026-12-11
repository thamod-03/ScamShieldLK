# F-09: ScamRadar report intake and public feed

## User outcome

People in Sri Lanka can submit a suspicious pattern without creating an account, understand how private report details are handled, and browse only moderator-approved anonymized summaries.

## Included

- Public ScamRadar feed with category, approximate district, date range, language, and report-count filters.
- Anonymous-first report intake with separate, optional follow-up contact consent.
- Private storage for report details; never publish the original description or evidence.
- Moderated, anonymized public alert records only. Public counts are explicitly community submissions, not verified victim totals.
- Honest configured/unavailable, empty, loading, validation, and submission states.

## Excluded

- Moderator review and publication controls (F-10).
- Evidence uploads, automated PII redaction, AI category/duplicate suggestions, and direct URL fetching.
- Collecting bank credentials, OTPs, PINs, payment credentials, or other people's contact details.
- Anonymous follow-up. Follow-up requires a separate contact field and explicit consent.

## Data and API contract

- `POST /api/v1/reports` accepts category, encountered channel, approximate district, occurrence date, language, optional free-text description, and separate consent choices. It never accepts or trusts a client-supplied owner, status, public summary, or moderation decision.
- Report descriptions have a strict size limit and are treated as hostile text. Do not log request bodies or include them in exception details.
- Consent to contact is independent from consent to retain a report for analysis. The report is never automatically public.
- A successful response returns an opaque report reference and an under-review status, without echoing submitted text or contact details.
- `GET /api/v1/alerts` reads only records explicitly approved and published by a moderator. It returns approved public fields and supports bounded filters. It never returns report rows, evidence, contact fields, or moderation notes.
- When storage is unavailable, report submission fails explicitly and the UI preserves no false success state. The public feed shows an unavailable state, not fabricated alerts.

## Security and privacy requirements

- Apply request-size limits, strict enum/date validation, abuse throttling, and generic server errors.
- Persist report records only after the product owner approves a documented private-data retention rule. Set `delete_at` on every private report and enforce the deletion operation; do not rely on a policy document alone.
- Store only data needed for triage. Keep any contact detail separate from the report description and expose it only to authorized moderators when contact consent is true.
- Keep RLS enabled. Anonymous callers cannot read private reports or write publication/moderation fields. Privileged database credentials stay in FastAPI server configuration.
- Public alert summaries are separate records, manually approved, and contain no direct identifiers, exact location, raw text, evidence, or unverified allegations.
- Never fetch submitted URLs. Do not render descriptions as HTML or trusted Markdown.

## Acceptance criteria

- Signed-out users can open `/radar` and `/radar/report`.
- Feed filters are accessible and affect the request; unapproved data cannot appear in the response.
- Report input is validated in FastAPI, and optional contact consent is distinct from analysis-retention consent.
- Successful submission has an honest receipt state; unavailable storage and invalid inputs have clear recovery guidance.
- All user-facing strings exist in English, Sinhala, and Tamil; draft translations remain visibly identified for review.
- No fake alerts, fake report counts, raw-report publication, or unsupported moderation claims appear.
- Database migration, RLS, retention enforcement, API contract, frontend states, and status documentation are reviewed together.

## External decision needed

Product owner must choose the retention period for private report details before persistent report intake is enabled. Approved anonymized public summaries have a separate lifecycle and should not retain private evidence by default.

## Dependencies and follow-up

- Supabase project and FastAPI server credentials are needed to exercise a configured database integration.
- F-10 adds the moderator queue, redaction review, duplicate grouping, audit history, and explicit publication confirmation.
- Verified official contact links and fluent Sinhala/Tamil safety copy remain release requirements.
