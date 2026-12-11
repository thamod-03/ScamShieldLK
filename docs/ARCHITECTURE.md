# ScamShield LK architecture

## Product shape

Use a **small two-service architecture**: Next.js App Router for the web frontend and FastAPI for the domain API. This matches the selected stack and gives Python-based detection, OCR, and evaluation work a clear home. Keep the service boundary limited to API responsibilities; do not split into more microservices.

## Runtime boundaries

```text
Browser: public pages, interactive UI, English / සිංහල / தமிழ்
  └─ Next.js App Router
       ├─ Server Components for page rendering and read-only UI composition
       ├─ Client Components for forms, chat, quizzes, and filters
       ├─ Supabase Auth session integration
       └─ Optional thin BFF/Route Handlers for browser-to-API calls
             ↓ short-lived user access token
          FastAPI domain API (Pydantic/OpenAPI contracts)
             ├─ Detector: validate → minimize/redact → signals → advisory result
             ├─ Assistant: safety rules → reviewed retrieval → provider adapter → citations
             ├─ Academy APIs and optional progress persistence
             ├─ ScamRadar intake → duplicate assistance → moderator approval → public aggregate
             └─ Supabase Postgres, private Storage, RLS; pgvector only when needed
```

Never call an LLM directly from a browser component. Keep provider keys, Supabase service-role keys, OCR credentials, and privileged moderation operations on server-only code paths.

## Current stack direction

- Next.js App Router, TypeScript, React, Tailwind CSS.
- Supabase Postgres/Auth/Storage and row-level security when persistence is introduced.
- `@supabase/ssr` for cookie-aware Next.js auth integration.
- Provider-neutral LLM adapter; choose a vendor only after reviewing data terms, cost, availability, and Sinhala/Tamil quality.
- Deterministic and explainable message/URL indicators before adding a trained classifier.
- FastAPI is the selected domain API for validation, detector/assistant orchestration, and report workflows.
- Begin detection with deterministic checks inside FastAPI; add OCR/classifier libraries incrementally when data and evaluation support them.

Read version-matched Next.js documentation from the installed package before relying on framework APIs. Do not assume older middleware, caching, or route conventions still apply.

## Feature boundaries

- `features/detector`: input validation, redaction, URL/text analysis, result vocabulary, recommendations.
- `features/assistant`: safe response policy, retrieval, source citation, feedback, provider adapter.
- `features/academy`: reviewed content, scenario rendering, quizzes, progress.
- `features/radar`: private report intake, duplicate grouping, publication-safe alert queries.
- `features/moderation`: role-gated review, redaction, decisions, audit events.
- `lib`: shared Supabase clients, validation, redaction, locale utilities, logging policy.

Keep shared primitives in `components/`; avoid feature-specific database or safety rules hidden inside generic UI components.

## Suggested data flow

### Detector

Browser submits only the minimum required input. Server validates size/type, strips secrets and personal data where feasible, runs deterministic analysis (and only then optional OCR/classifier/LLM), stores no raw input by default, and returns structured signals, advisory risk, limitations, and next steps. Do not log body text or screenshots.

### Assistant

Treat the question as untrusted content. Apply safety rules, retrieve from an allowlisted reviewed source catalog, pass only necessary context to the provider, return a concise answer with source citations and uncertainty, and record feedback without retaining the full question by default.

### ScamRadar

Submit privately, keep consent and contact fields separate, redact before moderator-facing public-summary drafting, assist duplicate detection, require human approval, and publish only approved anonymized summaries/aggregates.

## Proposed repository organization

```text
app/                 route shells and route handlers
components/          shared accessible UI
features/            detector, assistant, academy, radar, moderation
lib/                 security, validation, Supabase, locale, provider adapters
messages/            en, si, ta translations
content/              reviewed lessons and source registry
supabase/migrations/  schema, RLS policies, seed fixtures
docs/                 product/engineering safety and operations guidance
```

Suggested service boundary in the repository:

```text
frontend/ (current repository root: Next.js app)
backend/
└─ app/
   ├─ main.py
   ├─ api/v1/ (detector, assistant, lessons, reports, alerts, moderation)
   ├─ core/ (settings, auth, logging policy)
   ├─ schemas/ (Pydantic request/response contracts)
   ├─ services/ (domain use cases and provider adapters)
   └─ repositories/ (Supabase/Postgres access)
```

This is a target structure; create directories when a real slice needs them rather than empty scaffolding. See [`TECH_STACK.md`](TECH_STACK.md) for the API/auth boundary and stack rationale.
