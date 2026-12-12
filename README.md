# ScamShield LK

ScamShield LK is an integrated digital-safety product for Sri Lanka: advisory scam checks, grounded cybersecurity guidance, interactive learning, and moderated community trends.

## Run the frontend locally

1. Install Node.js compatible with the Next.js version in `package.json`.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Next.js.

The home message and URL checkers call the local FastAPI service for deterministic advisory analysis. To enable accounts (sign-in, sign-up with email verification and password reset), copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from your Supabase project, and set `SITE_URL` for production. Do not add a service-role key to any `NEXT_PUBLIC_` variable. The Supabase Auth settings these flows need are listed in [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md). Passwordless sign-in is excluded. See [`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md).

## Run the API locally

The FastAPI foundation is in `backend/`. It requires Python 3.11 or 3.12. See [`backend/README.md`](backend/README.md) for environment setup and the liveness endpoint.

ScamRadar persistence, moderation, shared rate limits, and optional Academy progress sync use ordered Supabase migrations. After configuring the Supabase CLI for your project, review the migrations, link the project with `supabase link --project-ref <project-ref>`, and apply them with `supabase db push --remote`. Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`; keep the service-role key on the API server and never in frontend environment variables. Private report details are deleted from the active database within 90 days unless they support an active published summary; system backups may retain earlier copies until their separately configured expiry, as disclosed in the report form. Database-backed features stay unavailable until the relevant migrations and backend credentials are configured; moderator accounts must also be added to the database allowlist. See [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md) before any deployment.

## Project guidance

GitHub Actions runs frontend lint, type checks, a production build and npm audit, plus FastAPI lint, pip-audit, compilation and import checks on pushes and pull requests. The API installs dependencies from `backend/uv.lock`. CodeQL scans JavaScript/TypeScript and Python; Dependabot checks npm, pip and GitHub Actions dependencies weekly. Configure `main` branch protection, require CI and CodeQL checks, and enable GitHub secret scanning/dependency alerts in repository settings before treating the remote as protected.

- [`AGENTS.md`](AGENTS.md): Codex and general coding-agent rules.
- [`CLAUDE.md`](CLAUDE.md): Claude Code entry point.
- [`scamshield-plan.md`](scamshield-plan.md): proposal-aligned full target, selected stack, page inventory, and Google Stitch prompts.
- [`docs/TECH_STACK.md`](docs/TECH_STACK.md): selected Next.js + FastAPI + Supabase stack and why each layer is used.
- [`docs/FRONTEND_IMPLEMENTATION.md`](docs/FRONTEND_IMPLEMENTATION.md): remaining frontend routes, work slices, design rules, and completion criteria.
- [`docs/AI_ENGINE_IMPLEMENTATION.md`](docs/AI_ENGINE_IMPLEMENTATION.md): concrete detector, assistant/RAG, OCR, and ScamRadar AI design.
- [`docs/FEATURE_BASED_AGENT_WORKFLOW.md`](docs/FEATURE_BASED_AGENT_WORKFLOW.md): Codex/Claude roles, feature-based delivery, Git/PR/CI standards, and handoff templates.
- [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md): deployment, monitoring, backup/restore, incident response, and external launch gates.
- [`docs/`](docs/): architecture, privacy, AI behavior, data/moderation, status, and development workflow.
