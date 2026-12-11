# Data model and ScamRadar moderation

This document describes a proposed model. Do not create persistent storage until the corresponding feature needs it and its consent, retention, deletion, access, and RLS rules are defined.

## Candidate entities

- `profiles`: minimal account preferences and roles; never banking information.
- `analysis_sessions`: outcome metadata and consent state; raw message/image content is not retained by default.
- `reports`: private intake fields, category, approximate district, language, date, consent, status, and private evidence reference.
- `moderation_events`: report ID, reviewer role/ID, timestamp, decision, redaction/action summary, and reason; do not duplicate sensitive content.
- `alerts`: approved anonymized public summaries and carefully bounded aggregate counts.
- `sources` / `source_chunks`: reviewed authority, title, canonical URL, language, publication/review dates, excerpt, and retrieval metadata.
- `lessons` / `scenarios`: reviewed learning content and fictional safe simulation data.
- `quiz_attempts`: minimal optional progress, linked to a user only when signed in and consented.
- `assistant_feedback`: rating and coarse feedback category; no full prompt by default.

## Report state machine

```text
submitted → triage → needs_redaction | duplicate_candidate | rejected
needs_redaction → triage
duplicate_candidate → grouped/triage
triage → approved_for_publication → published → corrected/withdrawn
```

Only authorized moderators can transition to `approved_for_publication` or `published`. Require a deliberate confirmation before publication and record an audit event for every decision. Reporters should see only their own report status when authenticated; public users see only approved alerts.

## Public alert contract

An alert contains a broad category, approximate district (never exact location), date range, approved anonymized pattern summary, report count with a defined aggregation threshold, moderation status, and last-reviewed/updated date. Every public surface must clarify that counts are community submissions, not verified victim totals.

The public summary must not include raw message text, names, private contact details, bank/account data, exact addresses, unreviewed accusations, or a link to malicious content.

## Database controls

- Use least-privilege roles and RLS for all user-owned and moderator-only tables.
- Do not trust client-supplied `user_id`, role, moderation state, or published status.
- Store uploaded evidence in private buckets with short-lived access, random object keys, and retention/deletion policies.
- Keep sources and public lessons reviewable with ownership and version history.
- Add indexes only to actual query patterns; prevent reports or alerts from becoming an open text-search index of sensitive content.
