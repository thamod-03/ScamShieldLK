# ScamShield LK

ScamShield LK is an integrated digital-safety product for Sri Lanka: advisory scam checks, grounded cybersecurity guidance, interactive learning, and moderated community trends.

## Run the full stack locally

This runs the web app, the API and a local Supabase (database, Auth, Storage and a mail catcher) together, with every migration applied and fictional seed data. Use it for any work that touches accounts, Academy sync, ScamRadar or moderation.

**Prerequisites:** Node.js 24, Docker Desktop (running), Python 3.11 or 3.12, and [uv](https://docs.astral.sh/uv/).

1. Install packages: `npm install`. This includes the Supabase CLI.
2. Start local Supabase: `npx supabase start`.
   - The first run downloads the Supabase images, which takes a few minutes.
   - It applies every migration in `supabase/migrations/` and then loads `supabase/seed.sql`.
3. Write the local environment files: `npm run local:env`.
   - This creates `.env.local` and `backend/.env` from `npx supabase status`, without printing any keys.
   - It keeps existing files unless you add `-- --force`.
   - It refuses to run against anything except a local Supabase URL.
   - Report intake is switched on in these local files only.
4. Start the API: in `backend/`, run `uv sync --locked`, then `uv run --locked uvicorn app.main:app --reload`.
5. Start the web app: `npm run dev`, then open <http://localhost:3000>.

**Local services:**

| Service | URL |
|---|---|
| Web app | <http://localhost:3000> |
| API | <http://127.0.0.1:8000> (docs at `/api/docs`) |
| Supabase Studio (database browser) | <http://127.0.0.1:54323> |
| Mailpit (catches sign-up and reset emails) | <http://127.0.0.1:54324> |

**Fictional seed accounts:** all three use the password `LocalOnly2026`, and they exist only on your local stack.

| Email | Username | Access |
|---|---|---|
| `moderator@example.test` | `@demo_mod` | ScamRadar moderator (`/moderation`) |
| `reviewer@example.test` | `@demo_reviewer` | Assistant source reviewer (`/assistant/review`) |
| `learner@example.test` | `@demo_learner` | Ordinary account |

**Seed reports:** the seed also adds five fictional private reports. Three of them describe the same delivery-fee pattern, so you can try grouping and publishing an alert.

**Reset and stop:**
- `npx supabase db reset` re-applies every migration and the seed, and wipes local data.
- `npx supabase stop` stops the stack.

**Notes:**
- **Email links:** local Auth works like the production setup in [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md) step 5. Email confirmation is required, passwords need 8+ characters with a letter and a number, and emailed links go to `/auth/confirm`. Open the emails in Mailpit.
- **Never on a hosted project:** don't use `seed.sql` or `npm run local:env` with staging or production.

## Run the frontend locally

1. Install Node.js compatible with the Next.js version in `package.json`.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Next.js.

The home message and URL checkers call the local FastAPI service for deterministic advisory analysis. To enable accounts (sign-in, sign-up with email verification and password reset), copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from your Supabase project, and set `SITE_URL` for production. Do not add a service-role key to any `NEXT_PUBLIC_` variable. The Supabase Auth settings these flows need are listed in [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md). Passwordless sign-in is excluded. See [`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md).

## Run the API locally

The FastAPI foundation is in `backend/`. It requires Python 3.11 or 3.12. See [`backend/README.md`](backend/README.md) for environment setup and the liveness endpoint.

ScamRadar persistence, moderation, shared rate limits, and optional Academy progress sync use ordered Supabase migrations. After configuring the Supabase CLI for your project, review the migrations, link the project with `supabase link --project-ref <project-ref>`, and apply them with `supabase db push --remote`. Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `backend/.env`; keep the service-role key on the API server and never in frontend environment variables. Private report details are deleted from the active database within 90 days unless they support an active published summary; system backups may retain earlier copies until their separately configured expiry, as disclosed in the report form. Database-backed features stay unavailable until the relevant migrations and backend credentials are configured; moderator accounts must also be added to the database allowlist. See [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md) before any deployment.

## Run the tests

All test data is synthetic. Never add real messages, reports, contact details or bank data.

| Layer | Command | What it covers |
| --- | --- | --- |
| API | `cd backend && uv run --locked pytest` | Detector and URL rules (including negation, Sinhala/Tamil phrases and the ReDoS guard), urgent-question rules, token verification, rate-limit failure handling, report and publication validation, personal-data redaction, duplicate matching, and a no-regression check on the evaluation corpus |
| Frontend | `npm test` | Password, username and redirect rules, moderator-side contact and name detection, and the response checks in `lib/api/` (with `fetch` mocked) |
| Database | `npm run test:db` | pgTAP tests in `supabase/tests/` for RLS, grants, usernames and alert-publication preconditions. Needs the local stack from `npx supabase start`. Each file runs in a rolled-back transaction. |
| Browser | `npm run test:e2e` | Playwright on the full local stack (`e2e/`): the critical journeys (check a message, a lesson quiz, ScamRadar and a private report, sign-up with email confirmation and password reset through the local Mailpit inbox, the moderator queue, the skip link); an axe WCAG 2.2 AA scan of every public route in English, Sinhala and Tamil; and a layout check at 360, 768, 1024 and 1440 px that fails when a page scrolls sideways or a control's text is cut off. Full-page screenshots go to `test-results/` (a CI artifact, never committed). |

### Browser QA locally

1. `npx supabase start`, then `npm run local:env` (once).
2. `npx playwright install chromium` (once).
3. `npm run test:e2e`. Playwright starts `npm run dev` and the API (`uv run uvicorn` on port 8000) unless they are already running. The journeys create fictional reports and `pw-…@example.test` accounts in the local database only.

If Windows has reserved port 8000 (Hyper-V does this after Docker starts; `netsh int ipv4 show excludedportrange protocol=tcp` lists the ranges), run the API on a free port, set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to match, and run `PLAYWRIGHT_API_PORT=<port> npm run test:e2e`.

On Windows, run Vitest from a path with an uppercase drive letter (`D:\...`, not `d:\...`). Otherwise it can load itself twice and fail with "Cannot read properties of undefined (reading 'config')".

## Project guidance

GitHub Actions runs frontend lint, type checks, unit tests, a production build and npm audit; FastAPI lint, pytest, pip-audit, compilation and import checks; the pgTAP database tests against a throwaway local Supabase stack; and the Playwright browser QA job against the full local stack (screenshots and the HTML report are uploaded as the `browser-qa` artifact), on pushes and pull requests. The API installs dependencies from `backend/uv.lock`. CodeQL scans JavaScript/TypeScript and Python; Dependabot checks npm, pip and GitHub Actions dependencies weekly. Configure `main` branch protection, require CI and CodeQL checks, and enable GitHub secret scanning/dependency alerts in repository settings before treating the remote as protected.

- [`AGENTS.md`](AGENTS.md): Codex and general coding-agent rules.
- [`CLAUDE.md`](CLAUDE.md): Claude Code entry point.
- [`scamshield-plan.md`](scamshield-plan.md): proposal-aligned full target, selected stack, page inventory, and Google Stitch prompts.
- [`docs/TECH_STACK.md`](docs/TECH_STACK.md): selected Next.js + FastAPI + Supabase stack and why each layer is used.
- [`docs/FRONTEND_IMPLEMENTATION.md`](docs/FRONTEND_IMPLEMENTATION.md): remaining frontend routes, work slices, design rules, and completion criteria.
- [`docs/AI_ENGINE_IMPLEMENTATION.md`](docs/AI_ENGINE_IMPLEMENTATION.md): concrete detector, assistant/RAG, OCR, and ScamRadar AI design.
- [`docs/FEATURE_BASED_AGENT_WORKFLOW.md`](docs/FEATURE_BASED_AGENT_WORKFLOW.md): Codex/Claude roles, feature-based delivery, Git/PR/CI standards, and handoff templates.
- [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md): deployment, monitoring, backup/restore, incident response, and external launch gates.
- [`docs/`](docs/): architecture, privacy, AI behavior, data/moderation, status, and development workflow.
