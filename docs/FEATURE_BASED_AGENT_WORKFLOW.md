# ScamShield LK feature-based agent workflow

## Purpose

Build the complete proposal-aligned ScamShield LK product through small, end-to-end feature slices. This is a feature-based workflow, not a product-phase plan. The target stays the four connected capabilities: scam detection, the grounded safety assistant, Scam Academy, and moderated ScamRadar.

## Current baseline

- The repository has a Next.js UI for public home, message and URL checkers, email/password sign-in with self-service sign-up, email verification and password reset, interactive Scam Academy with opt-in progress sync, an Assistant source-review gate, ScamRadar feed/intake screens, and a moderator workspace.
- FastAPI provides health, Supabase token verification, deterministic message/URL analysis, optional Groq explanation behind explicit consent, Assistant availability, ScamRadar APIs, role-checked moderation, and opt-in Academy progress endpoints. Supabase Auth uses SSR sessions; database-backed features need credentials and ordered migrations.
- The plan and safety constraints are in `scamshield-plan.md` and `docs/`.
- The project has a configured GitHub origin and feature branches. Keep changes local until the user asks to push or open a PR.

Keep `docs/DEVELOPMENT_STATUS.md` current so every agent can distinguish working behavior from mock behavior.

## Agent roles

### Product owner (user)

- Owns product priorities, scope decisions, external account/provider choices, official-source approval, and final product acceptance.
- Supplies secrets through secure environment configuration; never pastes production secrets into prompts, commits, or issue text.

### Codex — lead agent

- Primary implementation and integration agent; current preference: GPT-6 Luna, medium effort.
- Reads `AGENTS.md`, `CLAUDE.md`, the feature brief, and relevant docs before changing code.
- Owns task breakdown, Git integration, cross-service contracts, doc/status updates, and final handoff.
- Keeps a single source of truth for the branch and reports commands actually run.

### Claude Code — specialist / independent reviewer

- Secondary coding and review agent; current preference: Claude Opus 5.5, medium effort.
- Reads `CLAUDE.md` and `AGENTS.md` plus the feature's linked docs.
- Best used for an independent review of a concrete diff, a bounded feature in a separate branch/worktree, or a focused investigation.
- Must not edit the same checkout/files concurrently with Codex. Give Claude a commit/diff or isolated worktree and request findings with file/line evidence.

### Coordination rule

One agent owns a given branch/worktree at a time. Parallel tasks must have disjoint ownership and isolated worktrees. Do not ask both agents to “implement the whole feature” concurrently. The lead agent integrates and resolves conflicts; a reviewer reports findings before making changes.

## Feature delivery loop

1. **Create a feature brief.** State user problem, out-of-scope items, screens/routes, API/data impact, privacy/security risks, acceptance criteria, and dependencies.
2. **Check readiness.** Confirm the relevant Stitch screen, source material, language content, credentials, and upstream APIs are available. Use mock adapters only when clearly labeled.
3. **Plan contracts first.** Define UI states, FastAPI request/response schemas, errors, auth needs, consent/retention behavior, and database migration/RLS needs before splitting frontend/backend work.
4. **Create an isolated Git branch.** Use a short-lived feature branch and one owner. Use worktrees only after Git is initialized and keep each agent in its own worktree.
5. **Implement a vertical slice.** Deliver UI, server behavior, persistence/security where needed, and user-facing failure states together. Do not merge a button that points to a fake success.
6. **Review independently.** Codex reviews Claude work or Claude reviews Codex work against the brief, acceptance criteria, safety rules, and diff. The reviewer should identify risks/findings, not silently rewrite the author's branch.
7. **Verify and document.** Use the repository's agreed CI checks for the feature, update docs/status/API examples, and capture UI evidence for visible changes. Never claim verification that did not run.
8. **Open a pull request.** Summarize behavior, implementation, privacy/data flow, migrations, screenshots, verification, and remaining limits. Require a human review before merge.
9. **Merge and close.** Squash-merge after required checks and review. Delete the short-lived branch/worktree after confirming the merge. Update the feature status and next dependencies.

## Feature backlog and dependencies

This ordering reflects dependencies and risk; it does not split the product into phases. Build and merge each item as a complete feature slice while preserving the full product target.

| Feature | Deliverable | Depends on |
|---|---|---|
| F-00 Git and delivery foundation | Local Git repo on `main`, remote-host decision, branch/PR standards, CI skeleton, secret-safe config, FastAPI app skeleton, API versioning and health endpoint. | None |
| F-01 Shared frontend shell and localization | Responsive navigation, route structure, shared ScamShield tokens/components, real language switching, accessible mobile/desktop states. | F-00 |
| F-02 Accounts and consent | Supabase Auth sign-in, self-service sign-up with email verification, emailed password reset, cookie/session handling, optional account boundaries, consent and deletion UX. No passwordless or social sign-in. | F-00, F-01 |
| F-03 Text scam detector | Message input, privacy processing, explainable rule catalog, structured advisory outcomes, safe next steps, retention defaults. | F-00, F-01 |
| F-04 URL checker | Safe URL parsing and explainable indicators without arbitrary server-side fetching; limitations and safe next steps. | F-03 |
| F-05 LLM explanation provider | FastAPI provider interface, Groq adapter, configured baseline model candidate, bounded evidence explanation, schema validation and fallback behavior. | F-03 |
| F-06 Grounded assistant | Reviewed Sri Lankan source catalog, retrieval, citations validated against retrieved sources, abstention and urgent-response guidance. | F-00, F-01, F-05 |
| F-07 Screenshot/OCR check | Secure upload limits, OCR quality review for three languages, extracted-text analysis and OCR limitations. | F-03; can use F-05 only for explanation |
| F-08 Scam Academy | Searchable catalogue, fictional scenarios, quizzes, feedback, explicit-consent private completion sync, deletion, device-only anonymous completion markers (D3), and lesson recommendations. Editorial/fluent review and content expansion remain follow-ups. | F-01; F-02 |
| F-09 ScamRadar intake and public feed | Anonymous-first intake, consent separation, private report storage, approved alert schema, public filters and count disclaimer. | F-00, F-01, F-02 optional for follow-up |
| F-10 Moderation and pattern grouping | Role-gated queue, redaction tools, duplicate/category suggestions, decision audit, explicit human publication approval. | F-09 |
| F-11 Operational readiness | Language review, accessibility review, privacy retention/deletion, rate limits, dependency/security scanning, backup/restore and deployment runbooks. | Cross-cutting across all features |

See [`docs/features/F-11-operational-readiness.md`](features/F-11-operational-readiness.md) for the current delivery/security-check slice and remaining host/deployment requirements.

The remaining work across all features is split into slices RW-01 to RW-30 in [`REMAINING_WORK_WORKFLOW.md`](REMAINING_WORK_WORKFLOW.md). That doc also lists the open product-owner decisions and has a tracker for slice status.

Move a feature earlier only when its prerequisite exists and doing so does not bypass security or privacy requirements. Feature owners can split large slices into smaller PRs only when each remains reviewable and does not create a misleading incomplete user flow.

## Git and version-control standards

### Repository setup

- Initialize the repository with `main` as the default branch. Add a remote only after the user selects/creates the hosting project; never push to an unconfirmed remote.
- Protect `main`: no direct pushes, require pull requests and required CI checks; require at least one human review for security, auth, data, and AI policy changes.
- Commit `package-lock.json` and `backend/uv.lock`. Pin runtime versions and avoid floating production dependencies; CI must install the locked set and fail when the manifest and lockfile disagree.
- Keep `.env`, API keys, user submissions, screenshots, generated datasets, `.next`, `node_modules`, build artifacts, and local database volumes out of Git. Commit only sanitized `.env.example` files.
- Enable secret scanning and dependency alerts on the chosen host. Rotate any secret that is ever committed; removing it from a later commit is not sufficient.

### Branches and commits

- Branch names: `feat/<short-name>`, `fix/<short-name>`, `docs/<short-name>`, `chore/<short-name>`, `security/<short-name>`.
- Use Conventional Commits: `feat(detector): add advisory text analysis`, `fix(auth): reject expired sessions`, `docs(ai): document provider fallback`.
- Keep commits small and coherent. Do not bundle unrelated formatting, refactors, or features.
- Do not rewrite shared branches or force-push over another agent's commits. Rebase/merge only with the branch owner's coordination.
- Use pull requests for integration; squash-merge by default to keep `main` readable. Tag user-facing releases with Semantic Versioning once release management is adopted.

### Pull request contents

Each PR includes: linked feature brief; user-visible change; screenshots for UI changes; API/schema changes; migration and rollback notes; privacy/security impact; localization/accessibility impact; verification commands/results; and known gaps. Database changes use migrations reviewed alongside RLS policies—never undocumented production-console edits.

## CI and quality standards

Establish a GitHub Actions (or equivalent host CI) pipeline after the remote is selected. For relevant changes, CI should run formatting/lint, type checks, unit tests, API/schema checks, and integration/e2e checks for the critical user journey. Add dependency and secret scanning. Tests use synthetic fixtures, not real messages or bank data. Require the relevant checks to pass before merge; do not mark a feature complete if its required checks are skipped or failing.

The initial pipeline is in `.github/workflows/ci.yml`; it runs frontend lint/type/build and npm audit checks plus Python lint, pip-audit, compile, and import checks. `.github/workflows/codeql.yml` scans JavaScript/TypeScript and Python on pull requests, main-branch updates, and a weekly schedule. Dependabot is configured in `.github/dependabot.yml`. Unit and integration tests will be added with their feature contracts; configure GitHub branch protection to require CI and CodeQL checks and enable repository secret scanning/dependency alerts before merge protection is relied on.

For deployed environments: separate development, staging, and production credentials/data; use migrations with reviewed RLS; use least-privilege service identities; enable backups and a documented restore path; monitor availability, rate limits, and cost without logging message content.

## Agent task brief template

```text
Feature ID and outcome:
Owner agent / model:
Branch or worktree:
Read first: (AGENTS.md, CLAUDE.md, feature docs, Stitch screen)
Files/modules owned:
Acceptance criteria:
API/data/migration contract:
Privacy/security risks and controls:
Localization/accessibility requirements:
Dependencies/blockers:
Verification expected:
Handoff format: changed files, behavior, checks run, remaining gaps
```

## Review brief template

```text
Review this feature diff against its brief and ScamShield safety requirements.
Do not edit the branch. Return only actionable findings, ordered by severity,
with file/line, impact, and a concrete correction. Check auth/RLS, PII handling,
prompt injection, unsupported AI claims, localization, accessibility, errors,
and whether mocks are presented as real functionality.
```

## Completion rule

A feature is complete only when its acceptance criteria are met, privacy/security controls are enforced server-side, navigation and errors behave honestly, required review/CI gates pass, docs/status are current, and the user can see what was implemented versus what remains dependent on an external provider or decision.
