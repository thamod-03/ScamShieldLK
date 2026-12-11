# Development status

This is the source of truth for what the current repository actually does. Update it when features are connected or behavior changes.

## Implemented UI

- `/`: responsive public landing page with a message/link/screenshot selector, safe example, community-alert mock cards, and four module links.
- Home analysis action shows an explicitly labeled local demo result. It does not call a classifier, OCR service, LLM, or backend and does not store input.
- `/sign-in`: UI-only email/password sign-in and create-account tabs; includes optional name, confirmation field, and validation hints. It does not authenticate, transmit, or save credentials.
- Shared styling is in `app/globals.css`; framework shell/metadata in `app/layout.tsx`.

## Not implemented yet

- FastAPI backend service, API contracts, JWT verification, and frontend-to-API connection. FastAPI is selected in `docs/TECH_STACK.md`, but no Python backend has been scaffolded yet.
- Supabase project/client/auth, database schema, RLS, storage, or deletion/retention operations.
- Actual scam detector, URL reputation checks, OCR, trained ML classifier, or external model calls.
- Grounded AI assistant and reviewed source retrieval.
- Academy catalogue/content/progress persistence and real quiz behavior.
- ScamRadar submission, duplicate handling, moderator queue, publication workflow, or real alerts.
- English/Sinhala/Tamil runtime localization; current text includes some language names but selectors are visual only.
- Verified authority contact directory, deployment configuration, and operational monitoring.

## Integration rules

- Never relabel mock content as a real alert, classification, citation, or successful authentication.
- Before connecting a backend, follow `SECURITY_AND_PRIVACY.md`, `AI_SAFETY.md`, and `DATA_AND_MODERATION.md`.
- Keep demo input ephemeral. Do not add analytics or logging that captures message bodies or credentials.
- Update this file as soon as a prototype becomes a real integration; state provider, data retention, and user-facing limits.
