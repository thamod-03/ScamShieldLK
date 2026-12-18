# F-06: Grounded Safety Assistant

## User outcome

People can ask about suspicious messages, calls, links, and payment requests, and receive calm guidance grounded in reviewed sources with clear citations.

## Safety and privacy contract

- Until the source review packet in `docs/review/F-06-source-review.md` is approved by the product owner, the assistant must not provide Sri Lanka-specific factual guidance or generated chat answers.
- Runtime retrieval may use only explicitly approved, current, language-matched source records. No match means abstain; never invent a contact, process, policy, citation, or claim.
- Do not request or retain OTPs, PINs, passwords, card details, or banking credentials. Raw chat must not be logged or persisted by default.
- Before an external LLM call with the user's question, provide per-request consent, disclose provider and processing, minimize the data, validate answer and citations, and keep the capability disabled by default.
- Escalation instructions and official contacts require individually verified sources. Sinhala/Tamil safety copy requires fluent review.

## Current slice

- Assistant route fetches and validates readiness in English, Sinhala, and Tamil, shows loading/offline states, lists planned topics, and reminds users not to enter secrets. A separate static general-recovery panel remains visible while generated answers are disabled; it gives cautious account-protection steps without unverified hotline numbers or promises of recovery.
- FastAPI exposes `GET /api/v1/assistant/availability`; it counts only current approved source records and reports ready only when the assistant and Groq feature flags plus the server-side key are enabled. If Supabase credentials or the catalog migration are unavailable, the endpoint returns an unavailable response rather than claiming source review is pending. `POST /api/v1/assistant/sources/search` retrieves up to five excerpts matching the requested language from sources whose review date is still current. It abstains when there are no matches, stores no question, and never calls Groq.
- `POST /api/v1/assistant/answers` requires `provider_consent: true`, current approved retrieved excerpts, and both `SCAMSHIELD_ASSISTANT_ENABLED` and `SCAMSHIELD_LLM_ENABLED`. The adapter locally redacts common emails, credential values, and long number sequences before both retrieval and provider transfer, sends only the redacted question plus retrieved excerpts to Groq, requires structured output, and rejects unsupported citations, links, and phone-number-like output. It does not log or persist the prompt or answer. No current source means a safe abstention.
- Source-review routes are `GET /api/v1/assistant/review/sources`, `POST /api/v1/assistant/review/sources`, and `POST /api/v1/assistant/review/sources/{source_id}/decision`. They require a provisioned Supabase account and separate source-reviewer allowlist; moderator status and user-editable metadata do not imply this permission. Provision only through reviewed administration, for example: `insert into public.assistant_source_reviewers (user_id) values ('<auth-user-uuid>');`; disable a reviewer with `enabled = false`.
- The answer form appears only when the availability endpoint says the complete path is enabled. It shows a per-request consent checkbox and provider disclosure before submission, provides citations, and keeps the conversation in page memory only.
- A cited answer offers optional helpful/not-helpful feedback. The API accepts only a boolean rating and the answer language, applies a shared rate limit, and increments a daily aggregate. It never receives or stores the question, answer, account ID, or source IDs; aggregates are deleted after 180 days.
- Migration `202612110005_assistant_approved_sources.sql` creates the source catalog and excerpt table with a full-text search RPC. Migration `202612120007_assistant_source_review_workflow.sql` adds a separate source-reviewer allowlist, manual propose/approve/reject/revoke RPCs, and a minimal append-only review audit. It revokes direct service-role writes to source tables. The reviewer workspace is `/assistant/review`; it stores manually selected passages as proposed, and only an explicit allowlisted approval makes them retrievable. The migrations intentionally seed no source candidates.
- Migration `202612180020_assistant_review_errcodes.sql` makes "source not found" and "state conflict" decision errors return 409 instead of 503; `supabase/tests/07_assistant_review_errors.test.sql` covers it.
- Migration `202612170018_assistant_search_terms.sql` replaces the search RPC's all-words match, which made natural questions abstain. It drops words under three characters and common English question words, keeps an excerpt that contains at least two of the remaining words (or the only one), and ranks by matched words then `ts_rank_cd`. Approval, freshness and language filters are unchanged. `supabase/tests/05_assistant_search.test.sql` covers it. Matching is still word-for-word, so Sinhala and Tamil inflected forms that differ from the excerpt's wording are missed.
- Migration `202612120014_assistant_feedback_aggregates.sql` adds a service-role-only RPC that increments daily helpfulness totals by language and rating; a `pg_cron` job removes rows older than 180 days.
- Backend request size is capped, input length is bounded, responses are `no-store`, and Assistant search/answer calls share a database-backed rate limit across API workers when Supabase is configured. Search questions go only to the project's Postgres full-text index; no provider call or database persistence occurs.
- Source candidates are documented as proposed only.
- The generated-answer code is implemented but remains dormant until the source review packet is approved, current source records are provisioned, the ordered migration is applied, Groq is configured, and both feature flags are enabled. No candidates are seeded. Escalation contacts remain unavailable pending individual verification.

## Acceptance criteria

- No fabricated or unapproved source appears to a user.
- The route communicates availability honestly and is keyboard accessible/responsive.
- Every eventual factual response links to approved source metadata.
- Empty retrieval and provider failures return a clear abstention, not an uncited answer.
- User questions are neither stored nor included in ordinary application logs.
- Optional answer feedback stores only daily helpful/not-helpful totals per language, never the question, answer, source IDs, or user identifier.
- Only provisioned source reviewers may propose or decide source records; the database independently checks the reviewer allowlist for each source RPC.
- Source content cannot be directly changed by the API service role. Approval requires at least one excerpt and a next-review date no more than a year ahead; expiry removes it from search, and reviewers can reject or revoke it.
