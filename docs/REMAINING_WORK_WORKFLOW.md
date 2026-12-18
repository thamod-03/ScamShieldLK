# Remaining work: slice workflow

This document lists everything still needed to take ScamShield LK from its current state to the complete product in [`scamshield-plan.md`](../scamshield-plan.md). The work is divided into small vertical slices that can be developed one at a time.

It continues [`UI_ALIGNMENT_WORKFLOW.md`](UI_ALIGNMENT_WORKFLOW.md), whose UI-00 to UI-15 slices are merged. It also takes over that document's unfinished fix track (FX-01 to FX-06). The delivery rules are unchanged; they are in [`FEATURE_BASED_AGENT_WORKFLOW.md`](FEATURE_BASED_AGENT_WORKFLOW.md) and [`DEVELOPMENT_WORKFLOW.md`](DEVELOPMENT_WORKFLOW.md).

The slices are a way to organise the work, not product phases. Every slice works toward the same complete product: detector, assistant, Academy and ScamRadar, in English, Sinhala and Tamil.

## Where the project stands (2026-12-13)

**Built and merged to `main`:**

- **Interface:** every planned screen is built in the Stitch design, in English, Sinhala and Tamil.
- **Detector:** checks for messages, links and screenshots, using rules. Screenshot reading (OCR) is optional and off by default.
- **AI explanations:** optional, and need the person's consent each time.
- **Assistant:**
  - a source review workspace for approving guidance;
  - an answer path that only uses approved sources;
  - a static "already shared details or paid?" recovery panel.
- **Scam Academy:** six lessons with quizzes, and opt-in progress sync.
- **ScamRadar:** the report form, the public feed and the moderator workspace, with an audit trail and data retention rules.
- **Accounts:** sign-in, sign-up with email verification, password reset, usernames, and account deletion.
- **Security and checks:**
  - rate limits and security headers, including a nonce-based Content Security Policy;
  - CI, CodeQL and Dependabot;
  - an operations runbook.

**What is not true yet:**

- **Never run for real:** none of the database-backed features have been used against a real Supabase project. All 17 migrations are unapplied, and the auth email flows are untested.
- **No deployment:** there are no staging or production hosts, no deployment config and no API container.
- **Off by default:**
  - ScamRadar report intake;
  - assistant answers (no sources are approved yet);
  - AI explanations;
  - OCR.
- **No browser QA:** unit and database tests exist (RW-02), but responsive, keyboard, screen-reader and Sinhala/Tamil checks in a real browser haven't been done (UI-15 follow-up).
- **Not reviewed:**
  - Sinhala and Tamil copy is draft;
  - official contacts aren't verified, so the UI uses generic channel names;
  - there are no policy pages (Privacy, Terms, Accessibility, Contact).
- **Missing from the code:**
  - instant fixed answers in the assistant for urgent "I already shared my OTP / paid" questions;
  - linking ScamRadar reports to accounts (usernames are stored, but nothing uses them yet).

**Progress since this plan was written (2026-12-14):**

- **Merged:** RW-07 (#34), RW-08 (#35), RW-09 (#36) and RW-29 (#37).
- **Open items left from those:** RW-08, RW-09 and RW-29 each left something open; see the notes under each slice and the [slice tracker](#slice-tracker).
- **In progress:** RW-05 has started locally on `chore/staging-auth`, with a hosted Supabase project linked. Nothing from it is merged yet.

## How to use this document

1. **Pick a slice whose dependencies are done.** The [build order](#build-order) shows a sensible sequence. Slices without a dependency between them can run in parallel, in separate branches with separate owners.
2. **Check the gates first.** Each slice is marked:
   - **Agent:** a coding agent can build all of it now.
   - **Agent + owner:** an agent builds it, but it needs a product-owner decision, credentials or access first.
   - **Human:** reviewers or operators do the core work, and an agent supports with tooling or docs.
3. **Write a brief.** Turn the slice into a brief with the [template](FEATURE_BASED_AGENT_WORKFLOW.md#agent-task-brief-template): goal, scope, acceptance criteria, data and privacy impact, checks.
4. **Build it.** Use one branch (the name is listed with each slice), make small Conventional Commits, update [`DEVELOPMENT_STATUS.md`](DEVELOPMENT_STATUS.md) and the related docs, and open a PR using the template.
5. **Mark it done.** A slice is done only when it meets the [definition of done](#definition-of-done). Then add its PR number to the [slice tracker](#slice-tracker).

## Decisions needed from the product owner

These choices block or shape specific slices. Record each answer here when it's made.

On **2026-12-17** the product owner accepted the recommended default for every open decision. Where a default still needs something from the owner (credentials, named people, text), the last column says so; until it arrives, those slices stay blocked.

| ID | Decision | Blocks | Decision and what is still needed |
|---|---|---|---|
| D11 | Hosting providers and regions for web, API and Supabase | RW-05, RW-26 | **Accepted 2026-12-17:** Vercel (web), Render (API), Supabase in the nearest available region; recheck data terms before signing up. *Still needed:* accounts and staging credentials from the owner |
| D12 | Code scanning: buy GitHub Code Security, make the repo public, or keep results as run artifacts only | RW-04 | **Accepted 2026-12-17:** keep the current artifact-based CodeQL until the repo is public or Code Security is bought |
| D13 | Approve adding automated tests and running them in CI | RW-02, RW-03 | **Approved 2026-12-15** for pytest, Vitest and pgTAP (RW-02) |
| D14 | Approve Playwright as a dev dependency for browser QA | RW-03 | **Accepted 2026-12-17:** approved as a dev dependency; run it locally and in CI only |
| D15 | What account-linked reports keep after the account is deleted | RW-06 | **Accepted 2026-12-17:** remove the account link (`on delete set null`) and keep the report, which stays anonymous to the public and follows the normal 90-day retention |
| D16 | URL reputation provider, if any | RW-11 | **Accepted 2026-12-17:** only a provider that checks hash prefixes, so full URLs never leave the server. No provider is chosen yet, so structure-only checks stay; RW-11 starts with a design review once one is proposed |
| D17 | Allow multi-turn assistant conversations (D9 revisit) | RW-16 | **Accepted 2026-12-17:** keep single-turn until the RW-15 assistant evaluation passes; RW-16 stays parked |
| D18 | Save Academy badges and pre/post checks to accounts (D4 revisit) | RW-18 | **Accepted 2026-12-17:** display only; no new stored data |
| D19 | Who reviews Sinhala and Tamil copy and the official sources | RW-14, RW-15, RW-17, RW-25 | **Accepted 2026-12-17:** named fluent reviewers per language, plus a source approver. *Still needed:* the owner names the people |
| D20 | Who writes and approves the policy pages | RW-24 | **Accepted 2026-12-17:** owner-provided text with a legal review. *Still needed:* the text and the reviewer |

## Build order

The order follows dependencies and risk. Slices on the same line can run in parallel.

```text
Foundation   RW-01 local stack ─┬─ RW-02 tests ─── RW-03 browser QA
                                └─ RW-04 repo/host hardening (owner)
Detector     RW-07 URL fix ── RW-08 rule gaps ── RW-09 evaluation ──┬─ RW-10 OCR enablement
                                                                    ├─ RW-11 URL reputation (D16)
                                                                    └─ RW-12 classifier (data-gated)
Content      RW-14 official contacts ─┬─ RW-13 urgent templates
                                      ├─ RW-15 assistant sources + enablement
                                      └─ RW-17 Academy content
Environments RW-26 deploy (D11) ── RW-05 auth on staging ──┬─ RW-06 account-linked reports
                                                           └─ RW-20 ScamRadar on staging ─┬─ RW-21 moderation gaps
                                                                                          ├─ RW-22 AI moderation hints
                                                                                          └─ RW-23 pattern analytics
Launch       RW-24 policy pages · RW-25 language review · RW-27 monitoring · RW-28 drills · RW-29 metadata
             └──────────────────────────────── all ─────────────────────────────── RW-30 launch review
```

RW-01, RW-07, RW-13 (with generic contacts), RW-29 and the tooling part of RW-25 need no outside input, so they can start right away.

---

## Foundation

### RW-01 Local full-stack environment

**Agent** · `chore/local-stack` · Depends on: nothing

**Goal:** any developer or agent can run the web app, the API and a local Supabase together, with every migration applied. Most slices below need this.

**Scope:**
- Run the Supabase CLI locally (`supabase start`) using the existing `supabase/config.toml`, and apply all 17 migrations in order. Fix any migration that fails on a clean database.
- Add `supabase/seed.sql`, for local use only. It holds fictional accounts: one moderator, one source reviewer and one ordinary user, plus a few fictional reports, all clearly marked as fictional. Never apply it to staging or production.
- Document the local `.env.local` and `backend/.env` values in the README. Include the email-testing inbox (Inbucket) so sign-up and reset emails can be followed locally.
- Document SQL snippets for granting the moderator and source-reviewer roles by UUID, and reference them from the runbook.

**Out of scope:** hosted environments (RW-26).

**Acceptance:**
- On a fresh clone, the README steps bring up all three services.
- Migrations apply cleanly on an empty database.
- Locally, sign-up → verify → sign-in → reset password → set username → delete account works end to end.
- A fictional report can be submitted, moderated and published locally with the intake flag on.

**Status:** done on `chore/local-stack`.
- **Done:** see the README section "Run the full stack locally".
- **Checked:** every acceptance item, through Supabase Auth, Mailpit and the API.
- **Fixed along the way:** the moderator evidence-link bug.
- **Note:** current CLI versions call the email inbox Mailpit, not Inbucket.

### RW-02 Automated test foundation (FX-04, FX-05)

**Agent + owner (D13)** · `test/core` · Depends on: RW-01 for database-backed tests

**Scope:**
- **API (pytest):**
  - detector rules, including negation, the polynomial-regex fix and Sinhala/Tamil phrases;
  - URL analysis;
  - token verification;
  - report validation;
  - patterns for spotting personal information;
  - publication preconditions;
  - rate-limit behaviour when the limiter fails.
- **Frontend (Vitest):** the validators in `lib/api/`, `lib/auth/password-policy.ts`, `lib/auth/username.ts` and `lib/auth/redirects.ts` (`safeNextPath`).
- **Database:** RLS tests against the local stack, for example that a user can't read another user's profile or progress, and that only moderators can read the moderator queue.
- **CI:** add these to `.github/workflows/ci.yml` as required checks.
- **Test data:** synthetic only; never real messages or bank data.

**Acceptance:**
- The tests pass in CI on Python 3.11 and 3.12 and on Node 24.
- Breaking a rule or an RLS policy makes CI fail.

### RW-03 Browser QA and UI-15 completion

**Agent + owner (D14)** · `test/browser-qa` · Depends on: RW-01; RW-02 is helpful

**Scope:**
- **Playwright smoke tests for the critical journeys:**
  - check a message;
  - read a result;
  - take a lesson and its quiz;
  - view ScamRadar and submit a report (local stack);
  - sign up and reset a password (local inbox);
  - the moderator queue.
- **Screenshots** of every public route at 360, 768, 1024 and 1440 px in English, Sinhala and Tamil, saved as CI artifacts rather than committed.
- **Accessibility:** automated scans with axe, plus a manual keyboard and screen-reader walkthrough (focus after client-side navigation, skip link, dialogs and menus).
- **Fixes:** record findings in `UI_ALIGNMENT_WORKFLOW.md` under UI-15 and fix them in this slice, or in small follow-up PRs.

**Acceptance:**
- The smoke tests pass in CI.
- No serious or critical axe issues remain.
- The Sinhala and Tamil header, buttons and chips don't clip at 360 px.
- The UI-15 "still to do in a real browser" list is closed.

### RW-04 Repository and host hardening

**Human (owner) + Agent for docs** · `chore/repo-hardening` · Depends on: D12

**Scope:**
- **Protect `main`:** pull requests and passing CI and CodeQL checks required.
- **GitHub security features:** turn on secret scanning, push protection and dependency alerts.
- **Code scanning (D12):** if Code Security is bought or the repo goes public, set the `CODE_SCANNING_ENABLED=true` repository variable.
- **Dependabot:** move Python updates from `pip` to the `uv` ecosystem so they update `backend/uv.lock`.
- **Docs:** update the "Git and version-control standards" section, and record that the stacked UI PRs were merged with merge commits.

**Acceptance:**
- Direct pushes to `main` are blocked.
- A PR can't merge with failing checks.
- Dependabot opens Python PRs that update `uv.lock`.

---

## Accounts

### RW-05 Auth and account data on staging

**Agent + owner (D11, credentials)** · `chore/staging-auth` · Depends on: RW-26 for the staging host; RW-01

**Scope:**
- **Apply migrations:** all 17, including `202612130015_account_usernames.sql`, `202612160016_moderation_gaps.sql` and `202612160017_radar_patterns.sql`, to the staging Supabase project, following runbook step 3.
- **Configure Supabase Auth** as in runbook step 5:
  - confirm-email turned on;
  - email templates that use `token_hash`;
  - `/auth/confirm` added to the redirect allowlist;
  - `SITE_URL` set;
  - a real SMTP email sender;
  - minimum password length 8;
  - leaked-password protection, if the Supabase plan includes it.
- **Test every account flow on staging:**
  - sign-up, verification and resend;
  - sign-in when the email isn't confirmed yet;
  - forgot and reset password;
  - username check and change;
  - Academy sync, and deleting synced progress;
  - account deletion, including that synced progress and the profile are deleted with it.
- **Review session lengths:** check the access-token lifetime, since a deleted account's issued tokens stay valid until they expire (see F-02).
- **Docs:** fix whatever staging reveals, and update `DEVELOPMENT_STATUS.md` from "not tested end to end" to what was actually checked.

**Acceptance:**
- Every flow above works on staging.
- Emailed links survive email link scanners.
- Replies don't reveal whether an email has an account.

### RW-06 Account-linked ScamRadar reports (usernames)

**Agent + owner (D15)** · `feat/radar-account-link` · Depends on: RW-05, RW-20

**Goal:** a signed-in reporter can choose to link a report to their account. Moderators then see `@username` instead of an email, and the reporter can follow the report's status. This replaces the preview checkbox in the demo form.

**Scope:**
- **Migration:**
  - add a nullable `reporter_user_id` to `reports`, referencing `auth.users`, with the deletion behaviour chosen in D15;
  - add an explicit `account_link_consent` timestamp;
  - add RLS so reporters can read only the status of their own linked reports, never other people's reports;
  - update the retention cleanup so linked reports follow the same 90-day rule.
- **API:**
  - `POST /api/v1/reports` accepts an optional bearer token and an `account_link` flag, and links only when both are present and valid;
  - the moderator queue returns the reporter's username, and only for linked reports;
  - new `GET /api/v1/reports/mine` returns status and dates only, never the content.
- **UI:**
  - the live report form shows the "Link to my account as @username" checkbox when the person is signed in and has a username;
  - `/account` gets a "My reports" list showing status only;
  - the moderator detail panel shows `@username`.
- **Docs:** update `DATA_AND_MODERATION.md`, `SECURITY_AND_PRIVACY.md` and the deletion rules. Decide whether to keep `/radar/report/demo` or remove it.

**Out of scope:** messaging between moderators and reporters.

**Acceptance:**
- Anonymous reporting is unchanged and stays the default.
- Linking needs a separate, explicit choice.
- The public feed never shows usernames.
- Deleting the account follows D15.
- RLS tests from RW-02 cover the new tables.

---

## Detector

### RW-07 URL checks consistency (FX-01)

**Agent** · `fix/detector-url-consistency` · Depends on: nothing

**Scope:** links found inside a message currently get looser checks than `analyze_url`. Move the link checks into one helper in `backend/app/features/detector/service.py` that both paths use. It should:
- match shortener domains including their subdomains;
- convert international domain names (IDNA);
- strip the trailing dot from host names;
- detect IP-address hosts.

**Acceptance:** the same link gives the same signals whether it's checked on its own or inside a message.

**Status:** done in #34.

### RW-08 Detector rule gaps (FX-02)

**Agent + owner (D19 for language rules)** · `fix/detector-rule-gaps` · Depends on: RW-07

**Scope:**
- **Negation:** add negation handling to the urgency and income rules, like the credential and payment rules already have.
- **Payment context:** review how broadly `_PAYMENT_CONTEXT` matches.
- **Shorteners:** expand the shortener list.
- **Language:** run the Sinhala and Tamil phrase lists regardless of the UI language. People often paste messages that aren't in their UI language.
- **Singlish:** draft a list of romanised Sinhala ("Singlish") terms for fluent reviewers to check, and only enable the terms they approve.
- **Versioning:** bump `RULES_VERSION` and record each change in a rule changelog.

**Acceptance:**
- Negated phrases ("we will never ask for your OTP") don't trigger the signal.
- Sinhala and Tamil rules fire whatever the UI language is.
- Each new rule has a test case once RW-02 lands.

**Status:** mostly done in #35. See [`DETECTOR_RULE_CHANGELOG.md`](DETECTOR_RULE_CHANGELOG.md): message rules v3, URL rules v2.
- **Done:**
  - negation handling for the urgency and income rules;
  - a narrower trigger for high-risk advance-fee results;
  - `buff.ly` and `ow.ly` added as shorteners.
- **Still open:**
  - Sinhala and Tamil phrases still run only when that UI language is selected; this is deferred until a Tamil reviewer is available (D19);
  - the three draft Singlish phrases in the changelog are awaiting approval;
  - the v3/v2 rules are now covered by `backend/tests/` (RW-02).

### RW-09 Detector evaluation corpus and harness

**Agent + Human (D19)** · `feat/detector-evaluation` · Depends on: RW-08

**Scope:**
- **Corpus:** a versioned set of examples in English, Sinhala and Tamil, mixing synthetic messages with public ones that may be reused. Include legitimate messages, harmless lookalikes, ambiguous cases and each scam category. No real personal data.
- **Harness:** a script that reports, per language and category, how often the detector flags scams correctly, how often it wrongly flags legitimate messages, how often it says inconclusive, and how often a next step is unsafe.
- **Baseline:** fluent reviewers label the Sinhala and Tamil examples. Commit the baseline report and set improvement targets from it, as described in `AI_ENGINE_IMPLEMENTATION.md` §10.

**Acceptance:**
- The harness runs locally and in CI as a report that doesn't block merges.
- The baseline numbers are recorded per language.

**Status:** done for English only, in #36. See [`DETECTOR_EVALUATION.md`](DETECTOR_EVALUATION.md).
- **Done:** a harness, 21 fictional English cases, and a CI artifact on Python 3.12.
- **Baseline:** precision 75%, recall about 86%, and 2 of 7 legitimate messages wrongly flagged.
- **Still open:**
  - Sinhala and Tamil cases and baselines, which need labelling by fluent reviewers (D19);
  - a larger corpus with independent lookalike messages and permitted public examples, before targets are set;
  - the missed case: an impersonation message asking for a transfer without fee or credential wording.

### RW-10 OCR enablement

**Agent + owner (D11)** · `feat/ocr-enablement` · Depends on: RW-09, RW-26

**Scope:**
- **Container:** an API container with Tesseract and the English, Sinhala and Tamil language data.
- **Benchmark:** measure how well text is read from synthetic screenshots in each language, and record the results.
- **Staging:** enable `SCAMSHIELD_OCR_ENABLED` in staging only once the measured quality is acceptable.
- **Limitation copy:** update the copy for any language that falls short.

**Acceptance:**
- The quality of text extraction is documented per language.
- Screenshots that fail to read return the right unavailable or limitation codes.
- Images are never stored or logged.

### RW-11 URL reputation check (design first)

**Agent + owner (D16)** · `feat/url-reputation` · Depends on: RW-07, D16

**Scope:**
- **Design and review first:**
  - which provider;
  - privacy, preferring hash-prefix lookups so full URLs aren't sent;
  - what users are told;
  - rate and cost limits;
  - what happens when the provider is down.
- **Then build it** behind a feature flag. The API must never fetch or open the submitted URL.

**Acceptance:**
- The result says which checks ran.
- A clean reputation result never shows as "safe".
- Turning the flag off restores the current behaviour.

### RW-12 Optional ML classifier

**Agent + Human** · `feat/detector-classifier` · Depends on: RW-09 with a reviewed, language-balanced dataset

**Scope:** add a classifier as one more signal, never the final verdict, following `AI_ENGINE_IMPLEMENTATION.md` §2. It's ready only when it measurably beats the RW-09 baseline in all three languages.

**Acceptance:**
- The classifier's version and dataset version are recorded.
- It never overrides the privacy rules or the "advisory only" wording.

---

## Assistant and official content

### RW-14 Verified official contacts directory (FX-06)

**Human (D19) + Agent** · `content/official-contacts` · Depends on: D19

**Scope:**
- **Directory:** a reviewed data file in `lib/` of official channels: Sri Lanka CERT, Police cyber-crime reporting and bank fraud guidance. Each entry has its source URL, the date it was verified and the reviewer.
- **Wiring:** replace the generic channel names in:
  - the detector's "Need more help?" section;
  - the result page;
  - the assistant's recovery panel;
  - the ScamRadar trends sidebar;
  - the report confirmation.
- **Fallback:** entries past their review date fall back to generic names automatically.

**Acceptance:**
- Every contact shown has a source and review date.
- Nothing unverified is shown.
- Translations of the contacts are reviewed.

### RW-13 Urgent-response templates in the assistant

**Agent (copy needs D19 review)** · `feat/assistant-urgent-templates` · Depends on: RW-14 for named contacts; can ship first with generic ones

**Goal:** questions like "I already shared my OTP" or "I already paid" get a fixed, reviewed answer straight away, even when generated answers are off. This follows `AI_ENGINE_IMPLEMENTATION.md` §6.

**Scope:**
- **Detection:** spot these urgent questions with fixed rules in English, Sinhala and Tamil.
- **Templates:** fixed answer templates with calm, immediate steps, shown before any sourced or generated content.
- **Safety:** the templates never ask for or repeat secrets, and never promise money can be recovered.

**Acceptance:**
- Urgent questions get the template even when Groq and the sources are unavailable.
- The template is localised (draft until reviewed).
- Test cases are added in RW-02.

### RW-15 Assistant sources and enablement

**Human (sources) + Agent** · `chore/assistant-enablement` · Depends on: RW-05, RW-14, D19

**Scope:**
- **Source packet:** the product owner approves the source review packet (`docs/review/F-06-source-review.md`).
- **Reviewers:** provision reviewers, then enter and approve sources in `/assistant/review` on staging.
- **Model evaluation:** evaluate the Groq model in all three languages: citation correctness, unsupported claims, abstention quality, resistance to prompt injection, and urgent-response correctness.
- **Provider check:** re-check Groq's data handling.
- **Staging:** enable the assistant and AI flags in staging only, then update the status docs.

**Acceptance:**
- Answers cite only approved excerpts.
- With no matching source, the assistant declines rather than answering without a citation.
- The evaluation results are recorded per language.

### RW-16 Multi-turn assistant (optional)

**Agent + owner (D17)** · `feat/assistant-multi-turn` · Depends on: RW-15 and its evaluation passing

**Scope:** keep context for a short conversation in memory only, with the same consent, redaction and citation rules on every turn. Nothing is stored.

---

## Scam Academy

### RW-17 Academy content expansion and editorial review

**Human (D19) + Agent** · `content/academy-expansion` · Depends on: RW-14 for source links

**Scope:**
- **New lessons:** add lessons for topics the current six don't cover, such as SIM swap and account takeover, loan apps, romance scams, crypto and investment apps, and fake marketplace sellers. Each one is fictional, with a practice scenario, a distractor, hints and a three-question quiz.
- **Lesson details:** add duration and difficulty to each lesson card, as in plan prompt 5.
- **Sources:** add reviewed official source links inside lessons.
- **Review:** editorial review in English, then fluent review in Sinhala and Tamil.

**Acceptance:**
- New lessons work in the catalogue, the lesson screen, the quiz and the recommended-next-lesson flow.
- Reviewed lessons drop their "draft" marking per language.

### RW-18 Knowledge checks and badges (optional)

**Agent + owner (D18)** · `feat/academy-knowledge-check` · Depends on: RW-17

**Scope:** a short check before and after a lesson, as in plan prompt 7. Badges stay display-only unless D18 says otherwise. Results are never framed as a guarantee of safety.

---

## ScamRadar

### RW-20 ScamRadar on staging

**Agent + owner (credentials)** · `chore/staging-radar` · Depends on: RW-05, RW-26

**Scope:**
- **Retention jobs:** set the retention job token and a daily external call to the evidence cleanup, running before the database cleanup job. Check that the `pg_cron` jobs run.
- **Moderators:** provision a moderator.
- **Backups:** confirm the backup retention that the report form tells reporters about.
- **Full cycle:** with fictional data on staging only, turn on `SCAMSHIELD_RADAR_INTAKE_ENABLED`, then submit a report with evidence, triage, redact, check duplicates, publish, and confirm it appears in the feed and on the home alerts. Then correct and withdraw it.
- **Docs:** fix whatever staging reveals, and update the status docs.

**Acceptance:**
- The full report cycle works on staging.
- Evidence is deleted on schedule.
- The intake switch reliably closes the form.

### RW-21 Moderation workspace gaps

**Agent** · `feat/moderation-gaps` · Depends on: RW-20

**Scope:** close the Stitch gaps accepted in UI-13 that need API work:
- approve one report at a time, in addition to grouped publication;
- a date filter in the queue;
- an explicit action to link a duplicate;
- optionally, a warning when a description may contain a name.

Every action writes an audit event, and publication still needs a human to confirm.

**Acceptance:**
- Each new action has RLS or role checks and an audit entry.
- The UI-13 deviations table is updated.

### RW-22 AI-assisted moderation hints

**Agent + owner (provider review)** · `feat/radar-ai-suggestions` · Depends on: RW-20, RW-09-style evaluation for reports

**Scope:**
- **Suggestions:** suggest a category, a draft redacted summary, and possible duplicates across languages. Store them as suggestions only, never as facts, and never publish automatically.
- **Provider data:** reports are sent to a provider only after redaction and a privacy review.

**Acceptance:**
- Moderators can see, accept or ignore every suggestion.
- Suggestions alone never change a report's state.

### RW-23 Emerging-pattern analytics and district view

**Agent** · `feat/radar-patterns` · Depends on: RW-20

**Scope:**
- **Moderators:** trends across published and retained reports, such as categories that are rising.
- **Public:** an optional district view that shows nothing more precise than a district and keeps the rule of at least 3 reports.
- **Wording:** counts stay described as "community submissions".

**Acceptance:**
- No small counts or exact locations are exposed.
- Public numbers come only from published alerts.

---

## Platform and launch

### RW-24 Policy pages

**Human (D20) + Agent** · `content/policy-pages` · Depends on: D20

**Scope:**
- **Pages:** Privacy policy, Terms, Accessibility statement and Contact, in all three languages. The privacy policy must match the retention, provider and backup facts in the docs.
- **Footer links:** restore the footer links, closing D10.

**Acceptance:**
- The page text is approved by the owner.
- The footer links appear only for pages that are approved.

### RW-25 Sinhala and Tamil language review

**Human (D19) + Agent for tooling** · `content/language-review` · Depends on: D19; the tooling part can start now

**Scope:**
- **Tooling:** a script that exports every user-facing string from `messages/` with its screen and context, and imports reviewed versions.
- **Review markers:** a per-screen "reviewed" flag, so the translation notice disappears only where a screen is reviewed.
- **Order:** review safety-critical copy first: detector results, the assistant recovery panel, report warnings and auth.

**Acceptance:**
- Reviewed screens lose the draft notice.
- Unreviewed ones keep it.

### RW-26 Deployment: staging and production (FX-03)

**Agent + owner (D11, accounts)** · `chore/deploy` · Depends on: D11

**Scope:**
- **API container:** a Dockerfile, with Tesseract as an optional layer.
- **Host config:** for the chosen hosts, for example `render.yaml` and Vercel project settings, with separate development, staging and production environments.
- **Trusted proxy:** configure trusted proxy handling, so rate limits apply to the real client address (FX-03).
- **CORS:** set the exact allowed origins.
- **Readiness endpoint:** add one that checks Supabase and migrations and reports no sensitive data. Keep `/health` as a simple liveness check.
- **Runbook:** follow the runbook's release steps.

**Acceptance:**
- Staging deploys from `main`, and production from a tagged commit.
- The runbook's staging smoke check passes with fictional data.

### RW-27 Privacy-preserving monitoring

**Agent + owner** · `feat/observability` · Depends on: RW-26

**Scope:**
- **Error monitoring:** for web and API, with request bodies, headers and personal data scrubbed.
- **Alerts:** uptime and latency alerts.
- **Product counts:** aggregate counts only, with no content and no persistent identifiers, justified in `SECURITY_AND_PRIVACY.md`.
- **Ownership:** name the alert owners.

**Acceptance:**
- A forced error reaches monitoring with no message text, emails or tokens.
- Alerts reach the named owner.

### RW-28 Backup, restore and incident drills

**Human (operator) + Agent for docs** · `chore/ops-drills` · Depends on: RW-26, RW-20

**Scope:**
- **Restore drill:** restore a backup into an isolated project, following the runbook.
- **Incident drills:** rotate a key; turn intake off and back on.
- **Record:** note recovery time and any gaps, and update the runbook.

**Acceptance:** both drills are recorded, with no user content in the records.

### RW-29 Site metadata and performance budget

**Agent** · `chore/site-metadata` · Depends on: nothing

**Scope:**
- **Metadata:** a favicon and app icons, `robots` (internal routes noindexed and disallowed), a sitemap of public routes, and Open Graph metadata in three languages.
- **Performance:** a performance budget for low-end mobile on slow networks, with Lighthouse checks recorded for the main routes.

**Acceptance:**
- Internal routes are excluded from the sitemap and robots.
- Lighthouse scores are recorded, with no red flags on core web vitals.

**Status:** code done in #37.
- **Done:** icons, `robots`, a sitemap, and localized metadata. The budget is in [`PERFORMANCE_BUDGET.md`](PERFORMANCE_BUDGET.md).
- **Still open:** Lighthouse scores for the six main routes. They need a deployed site (RW-26).

### RW-30 Launch readiness review

**Human + Agent** · `docs/launch-review` · Depends on: all slices needed for launch

**Scope:**
- **Security review:** auth, RLS, the service-role boundary, rate limits and the Content Security Policy on the deployed hosts.
- **Final accessibility pass.**
- **Gate check:** confirm every launch gate in the runbook and `F-11-operational-readiness.md`.
- **Decision:** a go/no-go record that lists what is on and what stays off.

**Acceptance:** a signed-off checklist in `docs/`, and `DEVELOPMENT_STATUS.md` matching what is actually enabled.

---

## Definition of done

A slice is done when:

1. **Acceptance criteria met:** its acceptance criteria are met, and privacy and security rules are enforced on the server or in database RLS, not only in the UI.
2. **Honest states:** loading, empty, error, unavailable and success states are honest. Demo or mock behaviour is clearly labelled.
3. **Copy:** user-facing copy exists in English, Sinhala and Tamil, and drafts are marked as such.
4. **Docs:** `DEVELOPMENT_STATUS.md` and the related design, architecture and data docs are updated.
5. **Checks:**
   - CI and CodeQL pass;
   - the PR description lists only checks that actually ran;
   - a human reviewed any change touching security, auth, data or AI policy.
6. **Tracker:** the [slice tracker](#slice-tracker) is updated with the PR number.

## Slice tracker

| Slice | Title | Gate | Status | PR |
|---|---|---|---|---|
| RW-01 | Local full-stack environment | Agent | Done | #39 |
| RW-02 | Automated test foundation | D13 (approved) | Done (required checks need owner setup) | pytest, Vitest and pgTAP suites in CI; make the three test jobs required in branch protection (RW-04) |
| RW-03 | Browser QA and UI-15 completion | D14 (accepted) | Done (automated); manual screen-reader walkthrough and screenshot review need people | Playwright + axe CI job on the full local stack; fixed label-in-name on lesson text size and Tamil 360 px overflow; localized per-page titles added in `fix/page-titles` |
| RW-04 | Repository and host hardening | D12, owner | Not started | |
| RW-05 | Auth and account data on staging | D11, credentials | In progress (`chore/staging-auth`) | |
| RW-06 | Account-linked ScamRadar reports | D15 (accepted) | Done (local stack; staging with RW-05/RW-20) | Migration 19: optional `reporter_user_id` → `profiles` (`on delete set null`), consent time, reporter status RLS; `/reports/mine`; link checkbox, "My reports" on `/account`, `@username` for moderators; demo form kept |
| RW-07 | URL checks consistency (FX-01) | Agent | Done | #34 |
| RW-08 | Detector rule gaps (FX-02) | Agent, D19 | Mostly done; cross-language and Singlish open | #35; `text-rules-v5` adds English delivery-fee phrases (redelivery, customs/clearance, release, unpaid delivery fees, "pay the delivery fee"); `text-rules-v6` adds secrecy, private-chat, account-threat and new-number money-request signals (English) |
| RW-09 | Detector evaluation corpus | Agent, D19 | English baseline done; Sinhala/Tamil open | #36 |
| RW-10 | OCR enablement | D11 | Local check done (#46); user enablement not started | Tamil/line-wrap fixes in `text-rules-v4`/`local-ocr-v2`; Sinhala accuracy and a reviewed screenshot set still needed |
| RW-11 | URL reputation check | D16 | Not started | |
| RW-12 | Optional ML classifier | Data-gated | Not started | |
| RW-13 | Urgent-response templates | Agent, D19 review | Done (copy draft until D19) | Fixed-rule `POST /assistant/urgent-check` (`urgent-v1`) and trilingual templates; si/ta wording and phrase lists need native review; test cases go to RW-02 |
| RW-14 | Verified official contacts (FX-06) | D19 | Not started | |
| RW-15 | Assistant sources and enablement | D19, credentials | Code path checked locally (#47); real sources not started | Groq fixes and meaningful-word retrieval (migration 18); needs approved real sources, the D19 approver and fluent review of si/ta answers |
| RW-16 | Multi-turn assistant | D17 | Not started | |
| RW-17 | Academy content expansion | D19 | Not started | |
| RW-18 | Knowledge checks and badges | D18 (accepted) | Done (display only) | Optional pre-lesson check with the quiz questions, before/after comparison on the result, badge unchanged; nothing stored. More checks can follow RW-17 content |
| RW-20 | ScamRadar on staging | Credentials | Not started | |
| RW-21 | Moderation workspace gaps | Agent | Done (local stack; staging with RW-20) | Single-report approval, confirmed duplicate link, received-date filter, title-based name warning; migration 16 also fixes 503-instead-of-409 on stale decisions |
| RW-22 | AI-assisted moderation hints | Provider review | Not started | |
| RW-23 | Emerging-pattern analytics | Agent | Done (local stack; staging with RW-20) | Migration 17: moderator 14-day category and category+district trends with a "Rising" flag; public `/alerts/districts` totals from all matching published alerts, withheld under 3 |
| RW-24 | Policy pages | D20 | Not started | |
| RW-25 | Sinhala and Tamil language review | D19 | Not started | |
| RW-26 | Deployment (FX-03) | D11 | Not started | |
| RW-27 | Privacy-preserving monitoring | Owner | Not started | |
| RW-28 | Backup, restore and incident drills | Operator | Not started | |
| RW-29 | Site metadata and performance budget | Agent | Code done; Lighthouse after deploy | #37 |
| RW-30 | Launch readiness review | All | Not started | |

RW-19 is intentionally unused. Academy sync verification is part of RW-05.
