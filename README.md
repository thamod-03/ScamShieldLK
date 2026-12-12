# ScamShield LK

ScamShield LK is an integrated digital-safety product for Sri Lanka: advisory scam checks, grounded cybersecurity guidance, interactive learning, and moderated community trends.

## Run the frontend locally

1. Install Node.js compatible with the Next.js version in `package.json`.
2. Run `npm install`.
3. Run `npm run dev` and open the local URL printed by Next.js.

The home message and URL checkers call the local FastAPI service for deterministic advisory analysis. Sign-in remains a UI-only shell and is not wired to authentication. See [`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md).

## Run the API locally

The FastAPI foundation is in `backend/`. It requires Python 3.11 or 3.12. See [`backend/README.md`](backend/README.md) for environment setup and the liveness endpoint.

## Project guidance

- [`AGENTS.md`](AGENTS.md): Codex and general coding-agent rules.
- [`CLAUDE.md`](CLAUDE.md): Claude Code entry point.
- [`scamshield-plan.md`](scamshield-plan.md): proposal-aligned full target, selected stack, page inventory, and Google Stitch prompts.
- [`docs/TECH_STACK.md`](docs/TECH_STACK.md): selected Next.js + FastAPI + Supabase stack and why each layer is used.
- [`docs/FRONTEND_IMPLEMENTATION.md`](docs/FRONTEND_IMPLEMENTATION.md): remaining frontend routes, work slices, design rules, and completion criteria.
- [`docs/AI_ENGINE_IMPLEMENTATION.md`](docs/AI_ENGINE_IMPLEMENTATION.md): concrete detector, assistant/RAG, OCR, and ScamRadar AI design.
- [`docs/FEATURE_BASED_AGENT_WORKFLOW.md`](docs/FEATURE_BASED_AGENT_WORKFLOW.md): Codex/Claude roles, feature-based delivery, Git/PR/CI standards, and handoff templates.
- [`docs/`](docs/): architecture, privacy, AI behavior, data/moderation, status, and development workflow.
