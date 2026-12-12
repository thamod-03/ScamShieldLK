# ScamShield LK technology stack

## Selected direction

Use **Next.js + TypeScript for the frontend**, a **Python FastAPI service for the product API and AI/ML boundary**, and **Supabase Postgres/Auth/Storage** for managed data and identity. Use Google Stitch to explore and refine screens; production UI is implemented in this repository.

```text
Browser
  → Next.js App Router frontend
  → FastAPI domain API (Python)
  → Supabase Postgres / Auth / private Storage
  → model, OCR, or retrieval provider behind FastAPI adapters
```

## Components and why

| Layer | Choice | Why it fits ScamShield LK | Main trade-off |
|---|---|---|---|
| Frontend | Next.js App Router, React, TypeScript | Good fit for public content plus interactive tools in one app; file-based routes, server/client component split, and server rendering support accessible public pages and responsive flows. TypeScript gives shared UI/API contracts. | Next.js conventions change; agents must read the installed version's docs before using framework APIs. |
| Styling | Tailwind CSS 4 + existing CSS tokens; accessible primitives as needed | Fast to build consistent responsive layouts from Stitch, and the existing starter already uses Tailwind 4 and global design tokens. | Utility classes can become inconsistent; keep shared tokens/components and do not scatter one-off colors. |
| API/backend | FastAPI, Python, Pydantic | Dedicated domain boundary; request/response validation and OpenAPI documentation; Python fits future NLP, scikit-learn, OCR, and data-evaluation work. FastAPI supports typed data models and automatic API docs. | A second service adds deployment, authentication forwarding, CORS, observability, and versioned contracts. Keep the boundary deliberate. |
| Database | Supabase Postgres | Relational data fits reports, moderation, lessons, sources, and audit history. Postgres supports full-text search and optional pgvector. | Sensitive schemas need carefully designed grants/RLS, migrations, retention, and backup policies. |
| Authentication | Supabase Auth | Avoids building password/session security from scratch; supports email/password sign-in, sign-up with email confirmation and emailed password reset. | Email templates, redirect allowlist and rate limits must be configured in the Supabase project; requires correct cookie/session handling in Next.js and JWT verification/authorization at FastAPI. |
| File storage | Supabase private Storage | Suitable for optional report evidence when privacy and access policies are configured. | Evidence upload is a high-risk path: validation, redaction, private access, expiration/deletion, and malware-safe processing are mandatory. |
| AI/model access | Groq API + `openai/gpt-oss-120b` as the initial baseline candidate, behind a provider adapter in FastAPI | Groq offers a rate-limited free tier for prototyping; GPT-OSS 120B is currently listed as a production model and supports structured outputs. Use it for grounded answers and explanations of existing signals, not as the sole scam classifier. | Sinhala/Tamil safety quality is not yet validated. Free-tier limits vary by model/account. Review retention/transfer terms before any real submissions; production use is not approved by this recommendation alone. |
| Retrieval | Postgres full-text search first; pgvector if needed | Keeps trusted Sri Lankan source material close to product data and reduces early infrastructure. | Retrieval quality depends on reviewed, current sources and citations; embeddings do not establish authority. |
| OCR/classification | Start with deterministic checks; add Python libraries behind FastAPI when justified | Prevents a separate service from day one while retaining a natural home for OCR and ML when needed. | Do not promise screenshot or ML capability until integrated and measured. |
| UI design | Google Stitch | Already selected and used to generate the 11-screen ScamShield design set. Rapid iteration from prompts supports the user's workflow. | Generated screens are references, not production code; review responsive behavior, accessibility, privacy copy, and implementation details. |
| Hosting | Next.js host + container host for FastAPI + Supabase | Lets each runtime use a suitable platform and database service. Vercel and Render are reasonable initial candidates from the proposal. | Multiple vendors mean environment, CORS, logs, health checks, and deployment coordination. Pick exact providers when deployment constraints are known. |

## Recommended API ownership

FastAPI should own domain operations:

- `POST /api/v1/analyses` — validate and analyze one input; never retain raw content by default.
- `POST /api/v1/assistant/messages` — retrieve reviewed sources and generate a grounded response.
- `GET /api/v1/lessons` and `GET /api/v1/lessons/{slug}` — serve reviewed learning content.
- `POST /api/v1/reports` — private anonymous-first report intake with explicit consent fields.
- `GET /api/v1/alerts` — return only approved anonymized public alerts.
- `GET /api/v1/moderation/reports` and moderation decision endpoints — moderator-only operations with audit events.

Use `/api/v1` from the start and define Pydantic request/response models. Generate or maintain a TypeScript client from the OpenAPI schema once endpoint contracts stabilize; do not hand-maintain duplicate types indefinitely.

## LLM provider choice

Use Groq as the first development integration because it offers a rate-limited free tier and the user requested a free provider. Use `openai/gpt-oss-120b` as the first **baseline candidate**: Groq currently lists it under production models, and the model card documents structured-output support. This is a practical starting point, not a quality claim for Sinhala/Tamil. Keep `GROQ_API_KEY` and `GROQ_MODEL` in FastAPI server environment configuration; do not hard-code the model ID in routes. Benchmark on representative English, Sinhala, and Tamil ScamShield examples before launch. Groq's catalog and rate limits change, so check the current model list and account limits when implementation begins ([Groq models](https://console.groq.com/docs/models), [rate limits](https://console.groq.com/docs/rate-limits), [GPT-OSS model card](https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf)).

Keep screenshot processing on the OCR path initially; `gpt-oss-120b` is the selected text-model candidate, not the image/OCR choice. Groq currently lists Qwen3.8 27B as a preview model, so do not make it the default production candidate just because it accepts images ([Groq model catalog](https://console.groq.com/docs/models)).

Groq currently says inference inputs/outputs are not retained by default, but notes temporary logging can occur for reliability or abuse investigations, with data controls available. Treat that as a useful starting point, not a promise of zero retention: review account settings and current terms before using real user financial messages. For development, use synthetic or public examples and redact/minimize content ([Groq data handling](https://console.groq.com/docs/your-data)). Keep a provider adapter so a paid provider or self-hosted model can be substituted later without changing product contracts.

## Identity and database access rule

Supabase Auth issues the user session. The Next.js server validates the session and forwards the user's short-lived access token to FastAPI when making an authorized API call. FastAPI verifies token signature, issuer, audience, expiry, and role/claims before acting. User-scoped data access must preserve the user's identity and database policies. Any privileged moderation/service operation uses server-only credentials after explicit moderator authorization and is audited. Never trust role claims supplied by the browser or a client-editable profile field.

Use Supabase RLS as defense in depth on exposed tables; define grants and one policy per operation. Never expose a service-role/secret key to Next.js client code or the browser.

## Where each kind of logic belongs

- **Next.js:** page/layout rendering, responsive UI, localized messages, auth-aware navigation, forms, input hints, and optional thin BFF/proxy routes.
- **FastAPI:** server validation, detector orchestration, redaction policy, AI/retrieval integration, report workflow, authorization checks, and typed JSON responses.
- **Postgres/Supabase:** durable records, constraints, RLS, auth identities, private evidence storage metadata, reviewed content and audit trail.
- **Provider adapter:** LLM/OCR/classifier SDK calls, timeouts, bounded retries, safety filters, model version metadata, and no raw-body logging.

Avoid calling a Next.js Route Handler from a Server Component just to reach the same app; call the shared server-side client/service directly. Use Route Handlers when they are a true browser-facing boundary.

## Official references

- [Next.js App Router](https://nextjs.org/docs/app) and [Server/Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [FastAPI features](https://fastapi.tiangolo.com/features/) and [larger applications with routers](https://fastapi.tiangolo.com/tutorial/bigger-applications/)
- [Supabase SSR auth](https://supabase.com/docs/guides/auth/server-side) and [Postgres Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Tailwind CSS upgrade guide](https://tailwindcss.com/docs/upgrade-guide)

Framework and service versions can change. Use official version-matched documentation before implementation or deployment decisions.
