# Security and privacy requirements

ScamShield LK receives content that may include private communications and financial context. Privacy and abuse prevention are product requirements, not later polish.

## Data minimization

- Never ask for OTPs, passwords, PINs, card security codes, full card numbers, or bank account credentials.
- Warn users before message, screenshot, URL, or report submission. Encourage cropping/redaction of names, phone numbers, account details, addresses, and unrelated conversation content.
- Keep raw analysis input ephemeral by default. Persist only the minimum metadata needed for an explicitly requested feature.
- The optional AI second opinion is the only detector path that sends message text to a provider. It needs a separate per-request consent that names Groq, the United States and the 30-day logging window, and says names and typed details may remain. Before transfer the API removes emails, credential values, phone/account-length numbers, links and 4–6 digit codes, and trims to 2,000 characters. Neither the text nor the model output is stored or logged.
- Academy cross-device sync stores only completed lesson IDs and consent/completion timestamps after an explicit choice; users can withdraw sync and delete saved progress. Quiz answers and scores remain in memory only.
- Separate consent to retain analysis/report data from consent to contact a user. Both are optional and specific.
- Define deletion and retention behavior before enabling storage. Provide deletion for user-associated records where applicable.
- The only password ScamShield LK asks for is the person's own ScamShield account password on the sign-in, sign-up and reset-password forms. It goes straight to Supabase Auth through a server action and is never logged, stored by the app, or echoed back. Sign-up, resend-verification and forgot-password replies are identical whether or not an email has an account, so the forms cannot be used to check who is registered. Emailed links land on `/auth/confirm`, which uses the single-use token only after a button press and accepts only same-site relative `next` paths. Changing the password signs out the account's other sessions. Supabase Auth's own rate limits apply.
- Sign-up asks for a username: a pseudonymous handle stored in `public.profiles` (owner-readable only) so ScamShield LK can refer to the person without using their email. The form tells people not to use their real name or phone number, the rules reject all-number usernames, and names that look like staff or official bodies are blocked. A username's availability can be checked without signing in; this reveals only that a handle is in use, never an email address. Usernames are not shown publicly. A reporter may choose to link a ScamRadar report to their account; moderators then see `@username`, and the reporter sees only the report's status on `/account`. The access token is sent with a report only when that box is ticked.
- Signed-in users can delete their account from `/account`. FastAPI authenticates the caller and deletes only the matching Supabase Auth subject; account-owned records must use `ON DELETE CASCADE`, except account-linked ScamRadar reports, whose link is set to null so the anonymous report follows its normal retention (D15). Already-issued access JWTs can remain valid until expiry, so future sensitive endpoints need an explicit live-session check or suitably short token lifetime.
- Minimal moderation and source-review audit records may retain the deleted account's UUID and fixed action metadata to preserve accountability; they do not contain account credentials or private report/source text.
- Do not put submissions, prompts, screenshots, secrets, or sensitive model output in application logs, analytics, error tracking, or support tooling.
- Shared API rate-limit buckets store only a scope and an HMAC pseudonym of the client IP or authenticated user ID. The HMAC uses the server-only service-role key; entries expire shortly after their fixed window and a scheduled job removes expired rows. Never add raw IP addresses or request content to the rate-limit table.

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
- Assistant source records are managed through a separate database-provisioned reviewer allowlist and audited RPCs. The FastAPI service role cannot directly write source metadata or excerpts.
- Protect moderation actions from CSRF/replay where relevant; audit reviewer, decision, time, and changes without copying sensitive evidence into the audit record.
- Use secure cookies and framework-recommended auth/session handling. Never store credentials in localStorage.
- The only non-auth cookie is `scamshield-locale`, a functional preference holding `en`, `si` or `ta`. It carries no identifier, is not sent to FastAPI or third parties, and is mirrored in localStorage. Any new cookie or browser storage needs the same justification recorded here.
- Scam Academy keeps anonymous progress in `localStorage` under `scamshield-academy-progress` (decision D3): a version number, the IDs of completed lessons and the last opened lesson ID, used for lesson status and "Continue learning". It never holds quiz answers, scores, account IDs or typed text, is never sent to the API, and is validated against a lesson-ID pattern when read. The catalogue states that progress is saved on the device and offers "Clear progress on this device". It is device-level, so it is not cleared on sign-out; account sync remains separate and opt-in.
- Academy lessons keep the text-size choice in `localStorage` under `scamshield-lesson-text-size` (`sm` or `lg`; removed for the default). It is a display preference with no personal data and is never sent to the API.

## Public ScamRadar safety

- Store the original submission privately and separately from the candidate public summary.
- A moderator must approve an anonymized summary before publication.
- Remove names, direct identifiers, personal phone numbers, bank/account details, exact addresses, and allegations identifying private people.
- Group and aggregate with clear thresholds to reduce re-identification. Label counts as community reports, not verified victim totals.
- The `/radar` "Reported patterns by district" panel uses `scamshield_public_district_counts`, which sums published alerts only (each already holds at least 3 grouped reports) and withholds any district whose total is under 3; the API and the browser check the threshold again. No location finer than the district is ever shown. The moderator "Emerging patterns" view counts retained private reports but returns numbers only, lists category-and-district pairs only at 3 or more reports, and is never shown publicly. Revisit both thresholds when the documented aggregation policy is agreed.
- Maintain report-removal and correction workflows; keep reasons and audit history.
- ScamRadar private report details are deleted from the active database after 90 days unless they back a moderator-approved published summary. The scheduled cleanup defers deletion only while the linked summary remains published; withdrawal makes expired details eligible for the next cleanup. Database backups may retain prior copies until their separately configured expiry, which is disclosed in the intake consent. The anonymized summary is stored separately and never copies raw report text, contact details, or evidence.

## User-facing language

Analysis is an advisory awareness aid, not a bank, police, legal, or incident-response service. Provide calm safe steps and links to verified official channels. Never claim that an item is guaranteed safe or definitely fraudulent based only on a model result.
