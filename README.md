<div align="center">

# 🛡️ ScamShield LK

**Digital-safety companion for Sri Lanka, in English, සිංහල and தமிழ்**

Check a suspicious message, ask what to do next, learn the warning signs, and see scam patterns reported by the community, all in one private, plain-language app.

[![CI](https://github.com/thamod-03/ScamShieldLK/actions/workflows/ci.yml/badge.svg)](https://github.com/thamod-03/ScamShieldLK/actions/workflows/ci.yml)
[![CodeQL](https://github.com/thamod-03/ScamShieldLK/actions/workflows/codeql.yml/badge.svg)](https://github.com/thamod-03/ScamShieldLK/actions/workflows/codeql.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.11-009688?logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3FCF8E?logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![WCAG 2.2 AA](https://img.shields.io/badge/a11y-WCAG%202.2%20AA-5A3FC0)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)

[Features](#-features) · [Privacy](#-privacy-and-safety-by-design) · [Architecture](#-architecture) · [Quick start](#-quick-start) · [Testing](#-testing) · [Deploy](#-deployment) · [Status](#-project-status) · [Docs](#-documentation)

<img src="docs/assets/readme/home.png" alt="ScamShield LK home page with the message checker" width="860">

</div>

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🔍 Scam checker
Paste a **message** or a **link** (or a **screenshot** where OCR is enabled). Transparent rules look for warning signs common in Sri Lanka: OTP and PIN requests, upfront fees, delivery-fee lures, "account frozen" threats, a relative on a new number asking for money, requests for secrecy, moves to WhatsApp or Telegram, and risky link structures.

Every result explains **what was found, why it matters and what to do next**. It never says a message is "safe", and "inconclusive" is a valid answer.

</td>
<td width="50%" valign="top">
<img src="docs/assets/readme/detector-result.png" alt="High-risk result explaining two warning signs" width="100%">
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/readme/second-opinion.png" alt="Experimental AI second opinion card" width="100%">
</td>
<td width="50%" valign="top">

### 🤖 Optional AI, always opt-in
- **AI explanation:** rewrites the rule findings in plain language. Only the signal codes are sent, never your message.
- **AI second opinion:** when no rule matches, a redacted copy (numbers, emails, links and codes removed) can be checked by an AI model. It is clearly labelled *Experimental* and **never changes the result**.

Each needs its own consent, for one check at a time.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 💬 Safety Assistant
Ask "someone asked for my OTP, what now?" and get an answer **grounded only in reviewed sources, with citations**. If no approved source covers the question, it declines instead of guessing.

A fixed-rule **urgent check** shows step-by-step help first if you already shared a code, gave remote access or sent money. This works even when AI is off. Pasted scam messages are pointed to the checker.

</td>
<td width="50%" valign="top">

### 🎓 Scam Academy
Short lessons built on **safe, simulated examples**, with an optional quick check before each lesson, a three-question quiz, and a before-and-after comparison. Progress stays on the device; signed-in learners can choose to sync completed lessons.

<img src="docs/assets/readme/academy.png" alt="Scam Academy lesson catalogue" width="100%">

</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/readme/radar.png" alt="ScamRadar community patterns with district totals" width="100%">
</td>
<td width="50%" valign="top">

### 📡 ScamRadar
Report a scam anonymously, or link it to your account to follow its status. **Moderators review and redact every report** before anything is published. The public sees only anonymized pattern summaries and district totals, with fewer than three reports never shown.

Moderators get a queue, duplicate linking, trend detection and audited publishing.

</td>
</tr>
</table>

**Also included:** accounts with email verification and pseudonymous usernames, account deletion, an assistant source-review workspace, localized page titles, and a full WCAG 2.2 AA pass in all three languages.

---

## 🔐 Privacy and safety by design

| Principle | In practice |
|---|---|
| **Never ask for secrets** | No flow requests OTPs, passwords, PINs, card numbers or bank credentials, and the UI warns people not to paste them. |
| **Nothing stored by default** | Checked messages, links and screenshots are processed in memory and not saved; results live in browser memory for up to 15 minutes. |
| **Consent before any AI** | Every AI call needs a fresh, per-request opt-in that says what is sent and where. Text is redacted first. |
| **Advisory, not a verdict** | Results explain evidence and safe next steps. The app never promises detection or calls a message safe. |
| **Untrusted input stays data** | Messages and reports cannot change system behaviour; the AI is told to ignore instructions inside them, and its output is schema-checked. |
| **Human review before publication** | Raw reports are never public. Only moderator-approved, anonymized summaries and careful aggregates are shown. |
| **Least privilege** | Row-level security in Postgres, server-only keys, moderator and reviewer allowlists, and shared rate limits that fail closed in production. |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U([Person in Sri Lanka<br/>en · si · ta]) --> W

    subgraph Vercel
        W[Next.js 16 web app<br/>React 19 · Tailwind 4]
    end

    subgraph Railway
        A[FastAPI service<br/>rules · redaction · OCR]
    end

    subgraph Supabase
        DB[(Postgres + RLS)]
        AU[Auth]
        ST[Private storage]
    end

    LLM[[External AI provider<br/>opt-in only]]

    W -- HTTPS JSON --> A
    W -- sign-in --> AU
    A -- service role, server only --> DB
    A -- evidence --> ST
    A -. redacted, consented .-> LLM
```

| Layer | Technology | Responsibility |
|---|---|---|
| Web | Next.js 16 (App Router), React 19, Tailwind CSS 4, Lucide | Trilingual UI, accessibility, consent, session-only results |
| API | FastAPI, Pydantic, uv | Detector rules, URL structure checks, OCR, redaction, AI adapters, moderation, rate limits |
| Data and auth | Supabase Postgres, Auth, Storage, `pg_cron` | RLS-protected reports, audited moderation RPCs, retention jobs, assistant sources |
| Quality | Vitest, pytest, pgTAP, Playwright + axe, CodeQL, Dependabot | Unit, database, end-to-end, accessibility and security checks in CI |

---

## 🚀 Quick start

> **You need:** Node.js 24, Docker Desktop (running), Python 3.11 or 3.12 and [uv](https://docs.astral.sh/uv/).

```bash
# 1. Install packages (includes the Supabase CLI)
npm install

# 2. Start local Supabase: applies every migration and fictional seed data
npx supabase start

# 3. Write .env.local and backend/.env from the local stack (prints no keys)
npm run local:env

# 4. Start the API
cd backend && uv sync --locked && uv run --locked uvicorn app.main:app --reload

# 5. In another terminal, start the web app
npm run dev    # → http://localhost:3000
```

<details>
<summary><b>Local services and fictional accounts</b></summary>

| Service | URL |
|---|---|
| Web app | <http://localhost:3000> |
| API | <http://127.0.0.1:8000> (OpenAPI docs at `/api/docs` outside production) |
| Supabase Studio | <http://127.0.0.1:54323> |
| Mailpit (catches sign-up and reset emails) | <http://127.0.0.1:54324> |

All seed accounts use the password `LocalOnly2026` and exist only on your local stack.

| Email | Username | Access |
|---|---|---|
| `moderator@example.test` | `@demo_mod` | ScamRadar moderator (`/moderation`) |
| `reviewer@example.test` | `@demo_reviewer` | Assistant source reviewer (`/assistant/review`) |
| `learner@example.test` | `@demo_learner` | Ordinary account |

The seed also adds five fictional private reports; three share a delivery-fee pattern, so you can try grouping and publishing an alert.

- `npx supabase db reset` re-applies migrations and seed (wipes local data).
- `npx supabase stop` stops the stack.
- Never use `seed.sql` or `npm run local:env` against a hosted project.

</details>

<details>
<summary><b>Optional features (off by default)</b></summary>

Set these in `backend/.env` for local testing only:

| Variable | Enables |
|---|---|
| `SCAMSHIELD_LLM_ENABLED=true` + the AI provider key (see `backend/.env.example`) | AI explanation and AI second opinion |
| `SCAMSHIELD_ASSISTANT_ENABLED=true` | Generated assistant answers (needs approved sources) |
| `SCAMSHIELD_OCR_ENABLED=true` + Tesseract | Screenshot checks |
| `SCAMSHIELD_RADAR_INTAKE_ENABLED=true` | Private report intake (on in local files) |

</details>

<details>
<summary><b>Windows notes</b></summary>

- Hyper-V can reserve port 8000. Check with `netsh int ipv4 show excludedportrange protocol=tcp`, run the API on a free port, and set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to match.
- Run Vitest from a path with an uppercase drive letter (`D:\...`), or it can load itself twice.

</details>

---

## 🧪 Testing

All test data is synthetic. Never add real messages, reports, contact details or bank data.

| Layer | Command | Covers |
|---|---|---|
| API | `cd backend && uv run --locked pytest` | Detector and URL rules, negation, Sinhala/Tamil phrases, ReDoS guards, redaction, AI output validation, auth, rate limits, moderation, and a no-regression check on the evaluation corpus |
| Frontend | `npm test` | Password/username rules, API response validation, page titles, the pasted-message heuristic |
| Database | `npm run test:db` | pgTAP tests for RLS, grants, usernames, linked reports and alert publication |
| Browser | `npm run test:e2e` | Playwright journeys on the full local stack, an axe WCAG 2.2 AA scan of every public route in three languages, and layout checks at 360–1440 px |

Detector quality is tracked offline: `cd backend && uv run --locked python -m scripts.evaluate_detector` reports precision, recall and false-positive rate on the synthetic corpus (see [`docs/DETECTOR_EVALUATION.md`](docs/DETECTOR_EVALUATION.md)).

GitHub Actions runs lint, type checks, unit tests, a production build, `npm audit` and `pip-audit`, the pgTAP suite and Playwright on every push and pull request. CodeQL scans TypeScript and Python.

---

## ☁️ Deployment

| Part | Host | Config |
|---|---|---|
| Web app | **Vercel** (production branch `main`) | Zero-config Next.js; set `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SITE_URL` |
| API | **Railway** (root directory `backend`) | [`backend/Dockerfile`](backend/Dockerfile) + [`backend/railway.json`](backend/railway.json): non-root, locked dependencies, health check, production mode |
| Data | **Supabase** | Apply `supabase/migrations/` in order with a reviewed `supabase db push` |

The step-by-step guide covers environment variables, CORS, auth URLs, the proxy/IP caveat, backups and incident response: [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md).

---

## 📊 Project status

| Area | State |
|---|---|
| Checker (message, link) | ✅ Working with rules `text-rules-v6`; English rules tested, Sinhala/Tamil phrase lists awaiting native review |
| AI explanation and second opinion | ✅ Working behind consent and a server flag; second opinion is experimental and not yet evaluated on a labelled set |
| Screenshot OCR | 🟡 Working locally; off in production until Sinhala/Tamil OCR quality is validated |
| Safety Assistant | 🟡 Retrieval, citations, urgent help and source review work; waiting for reviewed official sources |
| Scam Academy | ✅ Six lessons, quizzes, pre-checks and optional sync; more lessons planned |
| ScamRadar and moderation | ✅ Intake, linked reports, moderation, trends and publishing work; launch waits on hosting and retention checks |
| Accounts | ✅ Sign-up with verification, usernames, password reset, deletion |
| Languages | 🟡 Full English, Sinhala and Tamil UI; Sinhala/Tamil safety copy is a draft pending fluent review |

Details: [`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md) · remaining slices: [`docs/REMAINING_WORK_WORKFLOW.md`](docs/REMAINING_WORK_WORKFLOW.md)

> [!IMPORTANT]
> ScamShield LK gives advisory guidance. It is not a guarantee and does not replace your bank, Sri Lanka CERT or the Sri Lanka Police. If you have already shared a code or sent money, contact your bank using the number on your card straight away.

---

## 📚 Documentation

| Topic | Document |
|---|---|
| Full product plan and screen inventory | [`scamshield-plan.md`](scamshield-plan.md) |
| Architecture and tech stack | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/TECH_STACK.md`](docs/TECH_STACK.md) |
| AI engine (detector, assistant, OCR) | [`docs/AI_ENGINE_IMPLEMENTATION.md`](docs/AI_ENGINE_IMPLEMENTATION.md) · [`docs/AI_SAFETY.md`](docs/AI_SAFETY.md) |
| Security, privacy, data and moderation | [`docs/SECURITY_AND_PRIVACY.md`](docs/SECURITY_AND_PRIVACY.md) · [`docs/DATA_AND_MODERATION.md`](docs/DATA_AND_MODERATION.md) |
| Frontend and design system | [`docs/FRONTEND_IMPLEMENTATION.md`](docs/FRONTEND_IMPLEMENTATION.md) |
| Detector rules and evaluation | [`docs/DETECTOR_RULE_CHANGELOG.md`](docs/DETECTOR_RULE_CHANGELOG.md) · [`docs/DETECTOR_EVALUATION.md`](docs/DETECTOR_EVALUATION.md) |
| Operations and deployment | [`docs/OPERATIONS_RUNBOOK.md`](docs/OPERATIONS_RUNBOOK.md) |
| API reference | [`backend/README.md`](backend/README.md) |
| Contributing workflow (agents, branches, CI) | [`docs/FEATURE_BASED_AGENT_WORKFLOW.md`](docs/FEATURE_BASED_AGENT_WORKFLOW.md) · [`AGENTS.md`](AGENTS.md) · [`CLAUDE.md`](CLAUDE.md) |

---

<div align="center">

Released under the [Apache License 2.0](LICENSE).

Built for safer digital life across Sri Lanka 🇱🇰

</div>
