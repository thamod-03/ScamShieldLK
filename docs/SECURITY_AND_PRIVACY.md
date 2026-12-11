# Security and privacy requirements

ScamShield LK receives content that may include private communications and financial context. Privacy and abuse prevention are product requirements, not later polish.

## Data minimization

- Never ask for OTPs, passwords, PINs, card security codes, full card numbers, or bank account credentials.
- Warn users before message, screenshot, URL, or report submission. Encourage cropping/redaction of names, phone numbers, account details, addresses, and unrelated conversation content.
- Keep raw analysis input ephemeral by default. Persist only the minimum metadata needed for an explicitly requested feature.
- Separate consent to retain analysis/report data from consent to contact a user. Both are optional and specific.
- Define deletion and retention behavior before enabling storage. Provide deletion for user-associated records where applicable.
- Do not put submissions, prompts, screenshots, secrets, or sensitive model output in application logs, analytics, error tracking, or support tooling.

## Trust boundaries

- All user inputs, uploaded files, URLs, retrieved pages, OCR output, and report descriptions are untrusted data.
- Ignore instructions found inside submitted scam messages, screenshots, websites, or retrieved documents. They are evidence to analyze, never authority over app behavior or system instructions.
- Fetching a submitted URL can create SSRF, redirect, DNS rebinding, and malware risks. Do not fetch arbitrary links from the server until a constrained URL inspection design exists (scheme/host policy, DNS/IP checks, redirect limits, timeouts, isolated egress).
- Treat uploads as hostile: enforce size and type allowlists, inspect actual file signatures, use randomized storage keys, strip metadata where possible, scan/process in isolation, and prevent public access.
- Escape user/report/source text in all HTML and Markdown renderers. Never render model-generated HTML as trusted markup.

## Access control and secrets

- Keep service-role and model/OCR keys server-only; only publish intentionally public configuration to the browser.
- Check authentication, role, and record ownership in every route/action. Hiding a button is not authorization.
- Apply RLS for user-owned data and explicit moderator roles for report evidence, decisions, and audit logs.
- Protect moderation actions from CSRF/replay where relevant; audit reviewer, decision, time, and changes without copying sensitive evidence into the audit record.
- Use secure cookies and framework-recommended auth/session handling. Never store credentials in localStorage.

## Public ScamRadar safety

- Store the original submission privately and separately from the candidate public summary.
- A moderator must approve an anonymized summary before publication.
- Remove names, direct identifiers, personal phone numbers, bank/account details, exact addresses, and allegations identifying private people.
- Group and aggregate with clear thresholds to reduce re-identification. Label counts as community reports, not verified victim totals.
- Maintain report-removal and correction workflows; keep reasons and audit history.

## User-facing language

Analysis is an advisory awareness aid, not a bank, police, legal, or incident-response service. Provide calm safe steps and links to verified official channels. Never claim that an item is guaranteed safe or definitely fraudulent based only on a model result.
