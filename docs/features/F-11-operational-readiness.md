# F-11: Operational readiness

## User and team outcome

The project can detect common code/dependency risks early, keep delivery checks repeatable, and clearly identify operational controls that still require deployment or repository administration.

## Scope

- Run frontend lint, type generation/type checking, production build, and npm advisory audit in CI.
- Run Python lint, dependency advisory audit, compilation, and application import checks on each supported Python version.
- Run CodeQL analysis for JavaScript/TypeScript and Python on pull requests, main-branch changes, and weekly.
- Keep automated checks least-privileged and dependency updates managed by Dependabot.
- Document checks that require GitHub settings or deployment credentials instead of claiming they are enabled.

## Current implementation

- `.github/workflows/ci.yml` contains frontend and API checks. The frontend uses `npm audit --audit-level=high`; the API installs its locked runtime and CI dependency set through uv and runs pinned `pip-audit`.
- `.github/workflows/codeql.yml` analyzes JavaScript/TypeScript and Python with `build-mode: none`, on pull requests to `main`, pushes to `main`, weekly schedule, and manual dispatch.
- `.github/dependabot.yml` updates npm, pip, and GitHub Actions weekly.
- `.github/pull_request_template.md` captures the linked feature brief, acceptance coverage, data/security review, migration order, localization/accessibility, verification evidence, and remaining launch gates.
- Next.js applies a nonce-based Content Security Policy on rendered pages through the installed Next.js Proxy pattern. Each request gets a fresh nonce forwarded to rendering and echoed in the response policy; the Supabase refresh-cookie response is preserved. Root rendering is dynamic so Next.js can attach the nonce to its runtime scripts/styles. The policy allows only configured API and Supabase origins for connections, blocks inline style attributes, and uses `unsafe-eval` only in development. The moderation trend uses a native progress element instead of a style attribute. Additional security headers remain enabled; `Strict-Transport-Security` is emitted only for production builds, with a one-year max age and no `includeSubDomains` until the deployment domain boundary is confirmed.
- FastAPI adds `Cache-Control: no-store` to every handled `/api/v1/` response in middleware, including HTTP errors, so private submissions, auth state, analysis results, reports, and operational responses do not become cacheable on handled error paths.
- [`OPERATIONS_RUNBOOK.md`](../OPERATIONS_RUNBOOK.md) documents deployment, migrations, secret configuration, monitoring, backup/restore, incident response, privacy retention, and remaining host-side setup. It is guidance only until the selected hosts and Supabase project are configured and restore procedures are exercised.
- Supabase migration `202612120012_shared_api_rate_limits.sql` adds an atomic shared fixed-window limiter for report intake, screenshots, Assistant requests and feedback, Academy progress, account deletion, optional LLM explanations, and moderator evidence access. API workers submit only an HMAC pseudonym derived from the client IP or authenticated user ID; raw identities are not stored. Rows expire shortly after their window and a ten-minute `pg_cron` cleanup bounds retention. Production requests fail closed when the shared limiter cannot make a decision; development can use the existing in-process fallback without Supabase.
- Assistant feedback is persisted only as daily helpfulness aggregates by language; a daily database job deletes aggregates older than 180 days. No prompts, answers, source identifiers, or account identifiers are stored.
- Route limits are configured per feature through the existing `*_REQUESTS_PER_MINUTE` settings. Anonymous routes key by the ASGI client's peer address; authenticated Academy progress keys by verified Supabase user ID. Do not trust client-supplied forwarding headers. Configure the production proxy/ASGI trusted-proxy list so the peer address is the verified client address.
- ScamRadar report intake is controlled by `SCAMSHIELD_RADAR_INTAKE_ENABLED`, which defaults to `false`. `GET /api/v1/radar/availability` exposes only the effective state and returns false unless the switch, Supabase URL/service-role credentials, and a 32-character retention-job token are configured. The report creation route independently enforces this gate. Keep it off until F-09 migrations, the external cleanup scheduler, role provisioning, retention/backup arrangements, and staging checks are complete.
- No user content is passed to these scanners.

## Remaining work

- Confirm the workflows execute successfully on GitHub and cover both Python 3.11 and 3.12. Local locked install, Ruff, pip-audit, compile, and import checks passed on Python 3.11.
- Apply the shared-rate-limit migration after the existing ordered migrations, then `202612120013_private_report_evidence.sql` and `202612120014_assistant_feedback_aggregates.sql`; confirm all `pg_cron` cleanup schedules and the private bucket policy on the target Supabase project.
- Configure the `SCAMSHIELD_RETENTION_JOB_TOKEN` and an external daily call to `/api/v1/maintenance/scamradar/evidence-cleanup` before enabling report intake; verify it runs before database report cleanup.
- Configure and verify trusted-proxy handling on the production ingress before relying on IP-based limits.
- Protect `main` and require CI and CodeQL checks.
- Enable GitHub secret scanning, push protection, and dependency alerts where available for the repository plan.
- Exercise the operations runbook against configured staging and production environments, including backup restore and incident drills.
- Keep report intake disabled until its external launch gates are complete; verify the switch and closed state during staging and incident drills.
- Add and run feature-level automated tests when the user authorizes testing and the corresponding acceptance contracts are ready.

## Acceptance criteria

- CI installs the frontend from `package-lock.json` and fails on high-severity npm advisories.
- Supported Python versions run Ruff, pip-audit, compilation, and an application import check.
- CodeQL workflows use read-only repository permissions except the security event permission required to upload findings.
- Repository docs distinguish configured workflows from host-side controls that remain pending.
- Rendered pages receive a per-request nonce CSP that permits configured API/Auth connections, preserves Supabase session refresh, and blocks inline style attributes.
- Database-backed request limits are atomic across API workers, do not persist raw client identities, and fail closed in production if the shared store is unavailable.
