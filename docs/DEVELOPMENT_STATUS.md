# Development status

## Implemented frontend

- Shared responsive site header and footer; navigation routes to Home, checker, Assistant, Learn, and ScamRadar.
- English/Sinhala/Tamil switching remembers the locale in local storage. Sinhala and Tamil copy is draft and visibly awaiting fluent review.
- The home message checker submits text to the versioned FastAPI endpoint only after Analyze is pressed. Deterministic advisory rules determine risk; optional AI explanations require per-request consent and send only derived codes. Submitted text is not persisted or logged. Screenshot checks remain unavailable.
- The Link tab submits a URL for local structural checks only (scheme, known shortener, punycode, IP host, embedded user information). The API never resolves, opens, redirects, or stores submitted URLs; results do not include a live reputation lookup.
- Detector outputs are localized in English, Sinhala, and Tamil. Sinhala/Tamil wording and matching rules remain drafts awaiting fluent review.
- Scam Academy now has a searchable, topic-filtered catalogue, three fictional practice scenarios, interactive warning-sign feedback, a three-question quiz, answer review, retry, and next-lesson flow. Progress is kept in memory for the current page session only. Lesson copy and Sinhala/Tamil safety translations still need editorial and fluent review.
- Sign-in is email/password only. Self-service sign-up and passwordless flows are excluded by the product owner's direction. Authentication is not connected and no values are transmitted or saved.
- Assistant and ScamRadar routes clearly state that the services are not connected yet.

## Implemented API foundation

- FastAPI app factory and versioned router are scaffolded in backend/app.
- GET /api/v1/health reports process liveness only.
- POST /api/v1/analyses handles message analysis; POST /api/v1/analyses/url handles URL structure analysis. The deterministic path is advisory and in-memory. A separate optional Groq explanation call occurs only when enabled and consented.
- Optional Groq explanations are connected behind a per-request consent checkbox and a server-side feature flag. Only risk/signal codes and language can be sent; raw messages and URLs are never passed to the provider. The flag defaults off and no API key is configured in the repository. An in-process per-IP limiter caps calls at five per minute by default; production needs a shared limiter before scaling to multiple workers.
- CORS is limited to configured origins; API documentation is disabled in production mode.
- Direct dependencies are pinned in backend/pyproject.toml. A resolved transitive lockfile and CI workflow remain pending. A GitHub origin is configured; changes remain local until explicitly pushed.

## Not implemented yet

- API auth/JWT verification and user accounts.
- Supabase project/client/auth, database schema, RLS, storage, retention, or deletion operations.
- URL reputation checks, OCR, or a trained ML classifier. Text and URL risk classifications remain deterministic rules; the optional LLM only explains existing results.
- Grounded assistant and reviewed source retrieval.
- Academy progress persistence, broader lesson library, and editorial/fluent review.
- ScamRadar intake, moderation, publication, or real alerts.
- Fluent review/accessibility validation of Sinhala and Tamil, verified official contact directory, deployment, and monitoring.

## Integration rules

- Keep demo content clearly labeled; never present mocks as real results, alerts, citations, or authentication.
- Follow SECURITY_AND_PRIVACY.md, AI_SAFETY.md, and DATA_AND_MODERATION.md before backend integration.
- Never log raw messages, credentials, screenshots, reports, or other sensitive submissions.
- Update this document when providers, retention, or user-visible behavior changes.
