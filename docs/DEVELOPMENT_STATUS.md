# Development status

## Implemented frontend

- Shared responsive site header and footer; navigation routes to Home, checker, Assistant, Learn, and ScamRadar.
- English/Sinhala/Tamil switching remembers the locale in local storage. Sinhala and Tamil copy is draft and visibly awaiting fluent review.
- The home message checker submits text to the versioned FastAPI endpoint only after Analyze is pressed. It uses deterministic advisory rules, does not persist or log submitted text, and does not call an AI provider. Screenshot checks remain unavailable.
- The Link tab submits a URL for local structural checks only (scheme, known shortener, punycode, IP host, embedded user information). The API never resolves, opens, redirects, or stores submitted URLs; results do not include a live reputation lookup.
- Detector outputs are localized in English, Sinhala, and Tamil. Sinhala/Tamil wording and matching rules remain drafts awaiting fluent review.
- Sign-in is email/password only. Self-service sign-up and passwordless flows are excluded by the product owner's direction. Authentication is not connected and no values are transmitted or saved.
- Assistant, Academy, and ScamRadar routes clearly state that the services are not connected yet.

## Implemented API foundation

- FastAPI app factory and versioned router are scaffolded in backend/app.
- GET /api/v1/health reports process liveness only.
- POST /api/v1/analyses handles message analysis; POST /api/v1/analyses/url handles URL structure analysis. Both are advisory, in-memory, and do not make external requests.
- A server-only Groq adapter for code-only explanations is being developed but remains disabled by default; no user-facing provider call or consent flow is connected.
- CORS is limited to configured origins; API documentation is disabled in production mode.
- Direct dependencies are pinned in backend/pyproject.toml. A resolved transitive lockfile and CI workflow remain pending. A GitHub origin is configured; changes remain local until explicitly pushed.

## Not implemented yet

- API auth/JWT verification and user accounts.
- Supabase project/client/auth, database schema, RLS, storage, retention, or deletion operations.
- URL reputation checks, OCR, a trained ML classifier, or user-facing external model calls. Text and URL checks are limited deterministic rules engines, not AI systems.
- Grounded assistant and reviewed source retrieval.
- Academy content/progress persistence and actual quiz behavior.
- ScamRadar intake, moderation, publication, or real alerts.
- Fluent review/accessibility validation of Sinhala and Tamil, verified official contact directory, deployment, and monitoring.

## Integration rules

- Keep demo content clearly labeled; never present mocks as real results, alerts, citations, or authentication.
- Follow SECURITY_AND_PRIVACY.md, AI_SAFETY.md, and DATA_AND_MODERATION.md before backend integration.
- Never log raw messages, credentials, screenshots, reports, or other sensitive submissions.
- Update this document when providers, retention, or user-visible behavior changes.
