# Development workflow for coding agents

## Goal and task shape

The goal is the integrated product in `scamshield-plan.md`. Work in complete, reviewable vertical slices across UI, server behavior, data rules, and relevant documentation. Slices are a workflow technique, not a product-phase plan. Do not silently remove a proposal module to reduce scope.

## Before editing

1. Read `AGENTS.md`, `CLAUDE.md`, `README.md`, and `docs/DEVELOPMENT_STATUS.md`.
2. Read the relevant safety/architecture doc for the feature.
3. Inspect existing routes, components, installed package versions, and the matching Next.js guide in `node_modules/next/dist/docs/` before using framework APIs.
4. Identify whether the work is UI-only, a real integration, or a migration. Keep that distinction visible.

## During implementation

- Make a coherent change with accessible labels, keyboard behavior, loading/error/empty states, and small-screen behavior.
- Validate all server inputs. The browser is not a trust boundary.
- Keep credentials and provider calls in server-only code. Use typed boundaries for detector/assistant results.
- Keep Next.js focused on UI and session integration; keep domain endpoints, validation, detector/assistant orchestration, and report workflows in FastAPI.
- Maintain the FastAPI OpenAPI contract and use it as the source for frontend types when contracts stabilize.
- Do not create fake success states for services that do not exist. Make demo and unavailable states explicit.
- Add dependencies only when a concrete requirement needs them; prefer the existing stack and package patterns.
- Keep changes scoped. Do not reformat unrelated code or create speculative empty directories.

## Agent coordination

- Each delegated task should name owned files or feature boundaries and expected handoff details.
- Avoid concurrent edits to shared files such as `app/layout.tsx`, global navigation, shared CSS, or package configuration unless one agent owns integration.
- The integrating agent reviews combined changes, resolves conflicts, updates status/docs, and reports verification truthfully.
- Do not delegate work that requires a missing secret, external account, human language review, or policy decision; surface the dependency instead.

## Verification and handoff

- Do not add or run tests unless the user asks for testing/verification. If asked, use available project commands and report exact results.
- Never describe a design, mock, or local UI state as a production feature.
- Update `docs/DEVELOPMENT_STATUS.md`, data-retention notes, and API/provider docs when integration status changes.
- Handoff should state files changed, behavior delivered, remaining external dependencies, and commands actually run.
