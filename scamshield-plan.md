# ScamShield LK — build blueprint

## Product direction

Build one integrated, trilingual digital-safety product for Sri Lanka around the proposal’s four connected capabilities: (1) advisory scam checks for text, URLs and screenshots; (2) a conversational safety assistant grounded in verified guidance; (3) practical lessons and quizzes; and (4) a moderated, anonymized ScamRadar. No staged/phased delivery is implied here; implementation can move in reviewable vertical slices while the target remains the complete proposal.

### Guardrails carried from the proposal

- Never request or retain OTPs, passwords, PINs, or full payment credentials.
- Make analysis advisory; allow “inconclusive,” explain signals and suggest safe next steps.
- Redact personal data before model calls where possible; get informed consent before retaining submissions.
- Keep public reports moderated and anonymized. Never publish private phone numbers, bank details, or unverified accusations.
- Ground assistant answers in reviewed Sri Lankan sources and provide source links; show emergency/reporting guidance without pretending to be an authority.
- Support Sinhala, Tamil and English. Have fluent speakers review translated content and evaluation examples.

## Selected stack

- **Frontend:** Next.js App Router + TypeScript + React for the responsive public and authenticated UI; use FastAPI as the separate domain API. Next.js supports file-system routing and React server features ([Next.js docs](https://nextjs.org/docs/app)).
- **UI:** Tailwind CSS + shadcn/ui, with accessible primitives and a shared ScamShield token layer. Use Google Stitch for fast high-fidelity screen exploration and prompt-driven variants; implement approved screens in the app rather than treating generated mockup code as production code ([Google on Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/)).
- **Data/auth/storage:** Supabase (Postgres, Auth, Storage, Row Level Security). Use `@supabase/ssr` cookie-based auth for Next.js server rendering, following the current Supabase SSR guidance ([Supabase SSR docs](https://supabase.com/docs/guides/auth/server-side)).
- **Search/retrieval:** PostgreSQL full-text search first; pgvector for reviewed source chunks and semantic retrieval when the corpus warrants it.
- **Backend/API:** FastAPI + Python + Pydantic is the selected domain API for validation, detection, assistant, reports, and moderation workflows. Its typed models and automatic OpenAPI docs support a clear frontend contract ([FastAPI docs](https://fastapi.tiangolo.com/features/)).
- **AI integration:** use Groq as the initial free-tier development provider behind a FastAPI adapter. Keep deterministic signals separate from LLM explanations. Choose a model after English/Sinhala/Tamil evaluation, and review current data controls before sending real user submissions. Start with deterministic URL/message indicators, then add OCR or ML libraries incrementally.
- **Deploy:** host the Next.js frontend and FastAPI backend as separate services, with Supabase for data/auth/storage. Vercel and Render are initial candidates from the proposal. Use environment configuration for secrets in both services.
- **Telemetry:** privacy-minimal product events; never log submitted message bodies, screenshots, secrets or model prompts by default.

### Architecture

```text
Browser (English / Sinhala / Tamil)
  └─ Next.js App Router frontend ⇄ FastAPI domain API (Python)
       ├─ Detector: validate → redact → URL/OCR/text signals → optional classifier
       ├─ Assistant: safety checks → reviewed-source retrieval → provider adapter → citations
       ├─ Academy: published lessons, scenarios, quiz attempts, progress
       └─ ScamRadar: consented reports → deduplicate/classify → moderation queue → public aggregates
             └─ Supabase: Postgres + RLS, Auth, private evidence storage, pgvector when needed
```

### Data model starting point

`profiles`, `analysis_sessions` (metadata and consent, not raw content by default), `reports` (private intake, redacted public summary, status, category, district), `moderation_events`, `alerts` (approved aggregates), `sources`, `source_chunks`, `lessons`, `scenarios`, `quiz_attempts`, `assistant_feedback`. Apply RLS to user-owned records and role checks to moderation. Retention and deletion rules should be explicit before storing user submissions.

## Repository structure

Current layout. Domain logic lives in FastAPI; Next.js is the presentation layer and has no `app/api/*` route handlers.

```text
scamshield-lk/
├─ app/                      Next.js App Router routes
│  ├─ page.tsx               home with embedded checker
│  ├─ detector/              input page and [analysisId] result
│  ├─ assistant/             safety assistant and review/ (source-review workspace)
│  ├─ academy/               catalogue, [lessonSlug] lesson, [lessonSlug]/quiz
│  ├─ radar/                 public trends and report/ intake form
│  ├─ moderation/            role-checked moderator workspace
│  ├─ sign-in/, account/     sign-in, sign-up, password reset, self-service deletion
│  └─ layout.tsx, globals.css
├─ components/               shared shell (layout, localization, auth) and feature UI
├─ lib/
│  ├─ api/                   typed, response-validating FastAPI clients
│  ├─ supabase/              browser/server/proxy SSR clients
│  └─ i18n/                  locale catalogue and district names
├─ messages/                 en.ts, si.ts, ta.ts plus feature copy (detector.ts, academy.ts)
├─ proxy.ts                  nonce CSP and Supabase session refresh
├─ backend/                  FastAPI domain API (Python, uv-locked)
│  └─ app/
│     ├─ api/v1/routes/      health, analyses, assistant, academy, radar, moderation, auth, maintenance
│     ├─ core/               config, auth verification, rate limits
│     ├─ features/           detector (rules, OCR), explanations (Groq), assistant, radar
│     └─ schemas/            Pydantic request/response models
├─ supabase/                 config and ordered SQL migrations (RLS, RPCs, retention jobs)
├─ docs/                     architecture, privacy, AI, moderation, status, feature briefs, design/stitch exports
├─ .github/                  CI, CodeQL, Dependabot, PR template
├─ .env.example, backend/.env.example
├─ package.json
└─ README.md
```

The UI work slices in [`docs/UI_ALIGNMENT_WORKFLOW.md`](docs/UI_ALIGNMENT_WORKFLOW.md) add shared primitives under `components/ui/` and route groups for the restricted moderator shell.

## Page inventory and Google Stitch prompts

Use the same ScamShield LK design system for every prompt: civic-trust styling; navy `#10243E`, blue `#1769AA`, teal `#20B8C5`, green `#18A878`, pale surfaces; Manrope headings and Inter body; rounded 12px cards; high contrast, responsive and accessible; plain language; English/Sinhala/Tamil language control. Avoid fear-based visuals and never imply certainty from AI.

### 1. Home / public dashboard

Design the ScamShield LK responsive public home page for Sri Lanka. Header: shield mark, Dashboard, Check a message, Ask assistant, Learn, ScamRadar; English/සිංහල/தமிழ் selector; sign-in. Hero says “Stay one step ahead of scams” and briefly explains the service. Feature a prominent checker with Message / Link / Screenshot tabs, paste area, “Try example: Fake job offer,” “Analyze safely,” and the reminder “Never share passwords, PINs or OTPs. Your check is advisory.” Below, four feature cards for Detector, Assistant, Academy and ScamRadar. Show 3 compact moderated, anonymized community alerts with category, district, date and report count; no contact or bank details. Add one practical safety tip and a clean footer. Signed-out visitors can explore.

### 2. Scam Detector input

Design a focused responsive “Check something suspicious” page. Reuse the standard header. Provide three input modes: Message, Link and Screenshot, with clear format-specific input, optional paste example, upload limits and accessible validation. Include a privacy panel that says content is checked safely, explain whether it is retained (default: not retained), and warn never to submit OTPs, passwords, PINs or full card/bank details. Include language selection, consent control only if retention is requested, Analyze safely CTA, and links to assistant and official help. Keep the page calm and supportive.

### 3. Detector analysis result

Design the result page for an analysis of a suspicious online job message. Show a prominent advisory label “High risk indicators found” with confidence described carefully, plus “This is not proof.” List detected signals in plain language (upfront registration fee, unusually high earnings, urgency), distinguish observed text from interpretation, and show safe next steps: do not pay, do not share identity/banking codes, independently verify the employer. Include check another message, ask the assistant, learn about job scams, and optionally report an anonymized pattern. Never repeat sensitive input or expose extracted contact details. Provide a “Why this result?” expandable explanation and data deletion/retention state.

### 4. AI Assistant conversation

Design a trilingual safety assistant chat screen. User asks: “Someone claiming to be from my bank is asking for my OTP. What should I do?” Reply immediately: do not share it; end the conversation and contact the bank through its official app/card/website. Use simple reassuring language, cite reviewed sources as compact clickable references, and distinguish general guidance from official advice. Include language switch, suggested questions, message composer, report-feedback controls, and a persistent reminder never to paste secrets. Add a clear route for someone who already paid or shared details, with calm immediate steps and official contacts verified before publication.

### 5. Scam Academy catalogue

Design a friendly learning catalogue with categories for bank impersonation, fake jobs, investment schemes, delivery-fee scams, prize scams and phishing. Show short lesson cards with duration, language, difficulty, progress and practical learning goal. Include a “Continue learning” card, search/filter, language selector and an accessible layout suitable for older adults and first-time learners. Use safe illustrative scenarios, no realistic live phishing links. Keep progress private and make account requirements clear.

### 6. Academy lesson / scenario

Design an interactive lesson about a fake job offer. Show a fictional message in a clearly labelled simulation card, with “Practice scenario — not a real offer.” Ask the learner to tap warning signs such as upfront fee, guaranteed daily income and pressure to act. Let them reveal hints, submit an answer, then explain each signal in simple language and give safe actions. Include progress indicator, text size/accessibility controls, language switch, next lesson and skip controls. Avoid reproducing usable malicious links or real personal details.

### 7. Academy quiz result / progress

Design a quiz completion page showing score and learning feedback without shaming. Summarize correctly identified scam indicators, explain any missed answers, recommend one relevant next lesson, and offer retry. Show private progress and earned badge, with accessible visual indicators that do not rely on color alone. Include pre/post knowledge check context where relevant and make clear that quiz performance is educational, not a guarantee of safety.

### 8. ScamRadar public trends

Design the public ScamRadar page with moderated anonymized reports only. Include filters for scam category, Sri Lankan district, language and date; an accessible list-first layout with optional simple map/district visualization that never plots exact addresses. Cards show category, district, first/last seen dates, number of similar community reports, an approved short pattern summary, and review status. Explain that report counts are community submissions, not verified victim totals. Include “Report a suspicious pattern,” source/last-updated metadata, and urgent safety links. Do not display phone numbers, account numbers, names or unreviewed allegations.

### 9. Submit a ScamRadar report

Design a privacy-first report form. Collect only necessary fields: scam type, where encountered, approximate district, date, language and optional description. Offer optional evidence upload with redaction guidance; explicitly say not to submit OTPs/passwords/PINs, full account/card numbers, or another person’s private details. Provide anonymous submission by default, a separate clear consent checkbox for follow-up contact, and a separate explicit consent choice if data may be retained for analysis. Explain moderation and what may become public in anonymized form. Confirmation state tells the user not to confront suspects and gives appropriate official channels.

### 10. Sign in / account

Design a simple accessible ScamShield LK sign-in page. Explain that an account is optional for checking a message and viewing public learning material; it enables saved learning progress and report follow-up. Provide an email-and-password Sign in form, a Create account form with email verification, and a Forgot password flow that emails a reset link. Do not provide passwordless sign-in. Keep clear privacy links, a language switch, and no social-login clutter. Never request banking credentials, OTPs, or payment details. Include calm error, loading and success states.

### 11. Account settings and deletion

Design an accessible account settings screen for an authenticated user. Show the signed-in email and explain that Academy progress is the only account data currently saved by ScamShield LK. Include a clearly separated permanent account deletion panel with a calm but unmistakable warning, a confirmation field requiring the exact account email, a destructive red action, and a cancel path. Explain that deleting the account also deletes saved lesson-completion progress and cannot be undone. Include loading, signed-out, service-unavailable, deletion-failure and success states. Never ask for a bank password, OTP or payment credential. Keep the page private, trilingual, keyboard accessible, and consistent with ScamShield's Civic Trust design system.

### 12. Moderator review queue

Design a restricted admin moderation dashboard for ScamRadar. Show pending, duplicate, needs-redaction and approved queues; search by internal report ID/category/district/date; a report detail panel with private evidence clearly separated from proposed public summary; redaction controls for names, phone numbers, bank/account data and links; duplicate grouping; approve / request edit / reject actions with reason; audit history and reviewer identity. Require a confirmation before publication and clearly show that public alerts are aggregate/anonymized. No public-facing user navigation. Use accessible keyboard-friendly table and status indicators.

## Build slices (continuous delivery, same full-product target)

1. Establish the shared shell, responsive navigation, localization framework, theme and public landing flows.
2. Wire the detector end to end: validation/redaction, advisory result model, safe sample data, explainability and deletion behavior.
3. Add reviewed-source assistant retrieval and multilingual answer/feedback flow.
4. Add Academy content, safe scenarios, quizzes and private progress.
5. Add private report intake, moderation queue, approved anonymized alerts and ScamRadar filters.
6. Harden role access, RLS, retention, accessibility, localization review, observability and deployment; evaluate quality separately by language.

These are workflow slices through one integrated build, not project phases or reduced product targets.

## Repo setup decisions to settle during implementation

Keep first release web-only and responsive. Use seeded/demo data to make all four modules navigable before external integrations. Choose an LLM vendor only after checking API availability and data terms. Source URLs and emergency contacts must be verified before launch. Do not claim measurable reduction in fraud without evidence.
