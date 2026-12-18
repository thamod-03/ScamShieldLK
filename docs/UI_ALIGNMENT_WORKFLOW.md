# UI alignment workflow: Stitch screens → production frontend

This plan closes the gap between the approved Google Stitch screens and the frontend currently in the repository, and folds in the outstanding fixes from the December 2026 repository review. It follows [`FEATURE_BASED_AGENT_WORKFLOW.md`](FEATURE_BASED_AGENT_WORKFLOW.md): one slice per branch and PR, Codex as lead implementer, Claude Code as specialist/reviewer, product owner approves decisions marked **Decision**.

## Source of truth

- **Screens:** [`docs/design/stitch/<screen>/screen.png`](design/stitch/) (visual target) and `code.html` (token and copy reference only).
- **Rules that override the screens:** `CLAUDE.md`, `AGENTS.md`, `SECURITY_AND_PRIVACY.md`, `AI_SAFETY.md`, `DATA_AND_MODERATION.md`. Where a screen conflicts with these, the rule wins and the conflict is listed under the slice.
- **Do not paste Stitch `code.html` into the app.** It loads Tailwind and Google Fonts from CDNs and uses Material Symbols, all of which the nonce Content Security Policy in `proxy.ts` blocks, and it hard-codes sample data. Rebuild each screen from shared components.

| Stitch folder | Route | Slice |
|---|---|---|
| `scamshield_lk_home_dashboard` | `/` | UI-04 |
| `scamshield_lk_detector_input` | `/detector` | UI-05 |
| `scamshield_lk_analysis_result` | `/detector/[analysisId]` | UI-06 |
| `scamshield_lk_ai_assistant` | `/assistant` | UI-07 |
| `scamshield_lk_scam_academy` | `/academy` | UI-08 |
| `scamshield_lk_academy_lesson` | `/academy/[lessonSlug]` | UI-09 |
| `scamshield_lk_quiz_completion` | `/academy/[lessonSlug]/quiz` | UI-10 |
| `scamshield_lk_scamradar_trends` | `/radar` | UI-11 |
| `scamshield_lk_report_scam_pattern` | `/radar/report` | UI-12 |
| `scamshield_lk_moderator_review_queue` | `/moderation` | UI-13 |
| `scamshield_lk_sign_in`, `scamshield_lk_sign_in_create_account` | `/sign-in`, `/account` | UI-14 |
| *(no screen)* | `/assistant/review`, footer pages | UI-03, UI-15 |

## Gap summary

What differs on every screen, so it is handled once in the foundation slices rather than per page:

| Area | Stitch target | Current frontend |
|---|---|---|
| Styling system | Tailwind tokens (Material 3 palette, spacing, radius, type scale) | One hand-minified `app/globals.css`; Tailwind installed but unused |
| Typography | Manrope headings, Inter body, Public Sans labels | Arial everywhere |
| Sinhala/Tamil glyphs | Not addressed in exports | Not addressed; Manrope/Inter have no Sinhala or Tamil glyphs, so a Noto fallback is required |
| Icons | Material Symbols (CDN) | lucide-react (keep lucide; CSP-safe) |
| Header | Underlined active nav item, segmented EN/සිං/தமி switcher, filled "Sign in" button | Similar structure, different styling |
| Footer | Privacy Policy, Terms of Service, Accessibility, Contact | Pages do not exist |
| Page header pattern | Pill eyebrow with icon, large heading, intro | Plain uppercase eyebrow text |
| Callouts | Tinted privacy/info/warning panels with icon | Inconsistent per page |
| Mobile | Exports are desktop-only | Basic breakpoints exist; mobile behaviour must be specified in each slice |

## Design decisions

**Status (2026-12-12):** the product owner approved the recommended default for every decision below. Treat the last column as the resolved outcome; reopen a decision only with a new product-owner direction and an update to the affected feature brief.

| # | Decision | Screens | Conflict | Resolved outcome |
|---|---|---|---|---|
| D1 | Self-service account creation | Sign-in screens show a "Create account" tab with name, password and confirm fields | F-02 and `scamshield-plan.md` exclude self-service sign-up | **Changed by the product owner (2026-12-12):** build sign-up with email verification. The Name field is left out (no feature needs it) |
| D2 | "Forgot password?" link | Sign-in | Not in F-02 scope; needs Supabase reset-email flow and new pages | **Changed by the product owner (2026-12-12):** build the emailed reset flow (`/forgot-password` → email → `/auth/confirm` → `/reset-password`) |
| D3 | Anonymous Academy progress "saved on this device" | Academy catalogue, quiz completion | Anonymous progress is currently page memory only | Allow lesson-completion markers (no answers or scores) in `localStorage` with a clear-progress control; update F-08 and privacy docs |
| D4 | Partial progress ("60% complete", "Resume lesson") and badges | Academy catalogue, lesson, quiz | No step-level progress or badge model exists | Phase in: completion-only status first; badges as local display derived from completion, no new server data |
| D5 | Optional "retain for pattern analysis and trend research" consent | Report form | No documented purpose, retention period or minimisation for research use | Do not add; keep the existing required moderation-storage acknowledgement |
| D6 | District required on report form | Report form marks it required | Current form keeps it optional for privacy | Keep optional with a "Prefer not to say" option |
| D7 | Human-readable report IDs (e.g. `RPT-2025-0842`) and reviewer name/role badge | Moderator queue | Reports use opaque UUIDs; moderator profile names are not stored | Display a short opaque prefix (first 8 chars); show the signed-in moderator's email only to themselves |
| D8 | "Request edits" moderator action | Moderator queue | The API has triage / needs_redaction / duplicate_candidate / rejected only | Map the button to `needs_redaction` |
| D9 | Multi-turn assistant chat | Assistant | Sending prior turns to Groq widens data sent to the provider | Keep single-question requests; show the current question and answer in chat layout without history |
| D10 | Footer pages content | All | No approved privacy policy, terms, accessibility statement or contact | Hide the links until reviewed content is approved (chosen in UI-03; no draft policy pages are published) |

## Slice plan

Order is dependency-driven. UI-00 to UI-03 are serial; UI-04 to UI-14 can run in parallel once UI-03 merges (one agent per slice); UI-15 closes. The fix track (FX) runs alongside and does not touch page styling.

```text
UI-00 → UI-01 → UI-02 → UI-03 ─┬─ UI-04 Home
                               ├─ UI-05 Detector input ── UI-06 Result
                               ├─ UI-07 Assistant
                               ├─ UI-08 Academy ── UI-09 Lesson ── UI-10 Quiz
                               ├─ UI-11 Radar trends ── UI-12 Report form
                               ├─ UI-13 Moderation
                               └─ UI-14 Sign-in / account
                                              ↓
                                         UI-15 QA and cleanup
FX-01 … FX-06 run in parallel (backend/docs/tests)
```

Each slice must: preserve existing API contracts unless stated, keep all three locales working (new strings added in en/si/ta, si/ta marked draft), provide loading/empty/error/success states, remove the legacy CSS it replaces, and update `DEVELOPMENT_STATUS.md` / `FRONTEND_IMPLEMENTATION.md` where behaviour changes.

---

### UI-00 Baseline and repository hygiene

**Branch:** `chore/ui-baseline`

- Split the uncommitted work on `feat/radar-intake` (≈96 files spanning F-02, F-06, F-07, F-09, F-10, F-11) into feature-scoped commits or branches and push, before any UI work branches from it.
- Commit the Stitch exports under `docs/design/stitch/` as reference (PNG + HTML), with a README noting `code.html` is not production code.
- Record the approved defaults for D1–D10.
- Fix the contradictory CSP statements in `DEVELOPMENT_STATUS.md` (lines 28 and 31).
- Update `scamshield-plan.md` repository structure to the real layout (FastAPI routes, `messages/*.ts`, no `app/api/*`).

**Done when:** working tree is clean on a pushed branch; docs agree with code.

### UI-01 Design tokens and typography

**Branch:** `feat/ui-tokens` · **Reference:** `<script id="tailwind-config">` in any `code.html`

- Define Tailwind v4 `@theme` tokens in `app/globals.css` from the Stitch config: colours (`primary #005087`, `primary-container #1769aa`, `secondary #006971`, `secondary-container #6deffd`, `tertiary #00593d`, `tertiary-fixed #7df9c3`, `error #ba1a1a`, `error-container #ffdad6`, `background/surface #f9f9ff`, `surface-container-low #f0f3ff`, `surface-container #e7eeff`, `on-surface #061c36`, `on-surface-variant #414750`, `outline #717781`, `outline-variant #c1c7d2`), radius (`lg 0.5rem`, `xl 0.75rem`), spacing aliases, and the type scale (`display-lg 40/48`, `headline-lg 32/40`, `headline-md 24/32`, `headline-sm 20/28`, `title-lg 18/26`, `body-lg 16/24`, `body-md 14/20`, `body-sm 12/18`, `label-lg 14/20`, `label-md 12/16`, `label-sm 11/16`).
- Load Manrope, Inter and Public Sans with `next/font` (self-hosted, CSP-safe), plus Noto Sans Sinhala and Noto Sans Tamil as fallbacks in each font stack.
- Accessibility guardrails: verify every text/background token pair against WCAG 2.2 AA; restrict `label-sm`/`body-sm` to metadata, never instructions or safety copy; global visible focus ring; 44px minimum height for primary controls.
- Leave existing class styles working so pages do not break; only the base font and colour variables change visibly.

**Done when:** tokens usable as Tailwind utilities; Sinhala and Tamil render in the intended fallback font; contrast table recorded in this doc or the PR.

**Implemented:** tokens are in the `@theme` block at the top of `app/globals.css`; fonts load through `next/font/google` in `app/fonts.ts` and are applied as CSS variables on `<html>`. Noto Sans Sinhala/Tamil are not preloaded and download only when those scripts render. Headings use `font-headline` (Manrope); body uses `font-body` (Inter); labels use `font-label` (Public Sans). A global `:focus-visible` ring uses `primary-container`, and `spacing-touch` (44px) is available for control heights. Legacy classes are untouched apart from the body font, a stronger sign-in input focus outline, and a visible focus ring on the Academy search box (it previously had none).

#### UI-01 token contrast (WCAG 2.2)

Pairs are the most frequent text/background combinations in the Stitch exports. "Inherited" text was checked against both the page background (`#f9f9ff`) and white cards.

| Text token | Background token | Ratio | Allowed use |
|---|---|---|---|
| on-surface | background | 16.32:1 | Any text |
| on-surface | surface-container-low | 15.46:1 | Any text |
| on-surface-variant | background / white | 8.93:1 / 9.37:1 | Any text |
| on-surface-variant | surface-container-low / surface-container | 8.46:1 / 8.06:1 | Any text |
| primary | background / surface-container-low | 8.02:1 / 7.60:1 | Any text, links |
| primary | primary-fixed / surface-container-high | 6.51:1 / 6.89:1 | Any text (chips, tabs) |
| primary-container | background / white | 5.50:1 / 5.77:1 | Any text, links |
| on-primary | primary-container / primary | 5.77:1 / 8.41:1 | Button text |
| tertiary | background / tertiary-fixed | 8.02:1 / 6.49:1 | Any text |
| on-tertiary-fixed-variant | tertiary-fixed | 7.26:1 | Success chips |
| on-secondary-container | secondary-container | 4.59:1 | Chips; avoid weights below 500 at 11–12px |
| on-primary-fixed-variant | primary-fixed | 7.24:1 | Info chips |
| secondary | background | 6.14:1 | Any text |
| error | background | 6.16:1 | Error text |
| on-error-container | error-container | 7.24:1 | Error panels and chips |
| outline | white | 4.51:1 | Text on white only; borders of form controls and icons |
| outline | background | 4.30:1 | **Not for body text** on the page background; borders and icons only |
| outline-variant | white | 1.70:1 | **Decorative dividers and card borders only**; never the only boundary of an input, checkbox or button (WCAG 1.4.11 needs 3:1) |

Rules for later slices: form controls use `border-outline`; status is never conveyed by colour alone (pair chips with an icon and text); `text-body-sm` and `text-label-sm` are limited to metadata such as dates and counts.

### UI-02 Shared component primitives

**Branch:** `feat/ui-primitives` · **Location:** `components/ui/`

Build once, styled from tokens, keyboard and screen-reader complete:

- `Button` (primary, outline, soft, destructive; sizes; icon slot; loading state), `LinkButton`.
- `Card`, `Panel` (with tinted variants: privacy/info, success, warning, restricted/danger).
- `Badge`/`Chip` (category, status with icon, "Safe simulation", "Reviewed pattern", count pill). Status never by colour alone.
- `PageHeader` (pill eyebrow + icon, heading, intro), `BackLink`.
- `Callout` (icon + bold lead + body), `StatusMessage` (loading/error/success, `role="status"`/`alert`).
- `Tabs` / `SegmentedControl` (ARIA tabs pattern), `ChipFilter` group, `ToggleButtonGroup` (radio semantics).
- Form: `Field`, `Input`, `Textarea`, `Select`, `Checkbox`/`CheckboxCard`, `FileDrop`, hint and error wiring.
- `ProgressBar` (native `<progress>`, no inline styles), `ScoreRing` (SVG with text equivalent), `Accordion` (`<details>`), `EmptyState`, `Timeline`.

**Done when:** each primitive used by at least one screen in later slices; no inline `style` attributes (CSP blocks them).

**Implemented:** `components/ui/` (import from `components/ui`) provides `Button`/`LinkButton`/`buttonClasses`, `Card`/`CardHeader`, `Badge`, `Callout`, `StatusMessage`, `Spinner`, `PageHeader`/`Eyebrow`/`BackLink`, `Tabs`/`TabPanel` (roving tabindex, Arrow/Home/End), `SegmentedControl` (aria-pressed), `ToggleGroup` (native radios in a fieldset; `chip` and `tile` variants), `Field` (render prop wiring label, hint, error, `aria-describedby`, `aria-invalid`), `Input`, `Textarea`, `Select`, `Checkbox`, `CheckboxCard`, `FileDrop`, `ProgressBar` (native `<progress>`), `ScoreRing` (decorative SVG plus real text), `Accordion` (`<details>`), `EmptyState` and `Timeline`. Primitives take every user-facing string as a prop so callers localize them. Only `Tabs` and `FileDrop` are client components. The legacy element resets (`a`, `button`, `body`) moved into `@layer base`, so utilities override them, and `@source not "../docs"` keeps the Stitch exports out of the generated CSS. All colour combinations introduced by the primitives (hover, selected and tinted states, including translucent backgrounds) were checked and pass WCAG AA: 4.98:1 or higher for text, and 4.73:1 for the progress bar fill against its track.

Usage rules: one `PageHeader` (h1) per page; `Callout` for static guidance and `StatusMessage` for responses to actions; `Badge` statuses always include an icon; `size="sm"` buttons and segmented controls are for secondary actions only, because they are below 44px.

### UI-03 App shell

**Branch:** `feat/ui-shell` · **Reference:** header and footer of every screen

- Header: shield logo, nav with underline active indicator and `aria-current`, segmented language switcher, filled "Sign in" button / signed-in account menu. Mobile: collapsible menu or scrollable nav, language switcher still reachable.
- Footer: copyright with current year, links to Privacy Policy, Terms of Service, Accessibility, Contact (**D10**).
- Route groups so `/moderation` and `/assistant/review` render a restricted internal shell (no public nav), per the moderator screen.
- Fix language flash: render the correct `lang` and dictionary on first paint (cookie-based locale read on the server, `localStorage` kept as fallback).

**Done when:** all routes use the new shell; skip link and focus behaviour preserved.

**Implemented:**
- **Root layout:** `app/layout.tsx` is now only the document shell. It reads the locale cookie, sets `<html lang>`, provides the locale and loads fonts.
- **Public shell:** `app/(public)/layout.tsx` adds `SiteHeader` and `SiteFooter`. The header has the brand, an underlined active nav item with `aria-current`, the `SegmentedControl` language switcher, and the `Button`-based account control. Below `lg` it collapses into a Menu toggle (`aria-expanded`/`aria-controls`, Escape closes and returns focus).
- **Internal shell:** `app/(internal)/layout.tsx` (`/moderation`, `/assistant/review`) adds `InternalHeader`: a restricted badge, "Back to public site", the language switcher and the account control, with `robots: noindex`.
- **Not-found page:** `app/not-found.tsx` gives unknown URLs a localized 404 with the public shell.
- **Footer (D10):** the policy links stay hidden until reviewed content exists. The copyright year is computed on the server in Asia/Colombo time.
- **Language flash fixed:** the preference is stored in the `scamshield-locale` cookie and read on the server. Existing localStorage preferences migrate once.
- **Legacy CSS:** the header, nav, footer, skip-link and language-switcher rules were removed. `.brand-mark` remains for the sign-in page until UI-14.

### UI-04 Home dashboard

**Branch:** `feat/ui-home` · **Screen:** `scamshield_lk_home_dashboard`

- Centred hero with "Free civic-tech protection for Sri Lanka" pill, heading, intro.
- Embedded checker card: tabs, textarea, "Try example: Fake job offer" chip, "Analyze safely" button, privacy reminder line. Keep the AI-explanation consent control (screen omits it; consent is mandatory).
- Four feature cards with tinted icon tiles.
- "Latest community alerts": fetch the 3–4 most recent **published** alerts from the existing radar API (category chip, district, relative date, report count, summary); empty state "No reviewed alerts yet" and unavailable state. Never show the sample alerts from the screen.
- Safety tip card with outline "Read more tips" button → `/academy`.
- Fixes the duplicated `radarPageIntro` text in the current alerts panel.

**Implemented:**
- **Shared checker:** the checker card is now `components/detector/detector-checker.tsx` (`variant="home"` uses soft tabs, `variant="page"` filled tabs), built from `Tabs`/`TabPanel`, `Textarea`, `Input` (link mode), `FileDrop` (screenshot mode), `Checkbox` (AI consent, unchanged rules), `Button` and `StatusMessage`. The analysis logic, consent reset rules, 5 MiB check and result handoff are unchanged. The mode-specific privacy notice stays visible under the "never share" line; the screen omits it, but it is a required disclosure.
- **Home page:** `app/(public)/page.tsx` has the centred `PageHeader` hero, the four feature cards with tinted icon tiles, `CommunityAlerts` and the safety-tip card.
- **Community alerts:** `components/home/community-alerts.tsx` requests the four most recent published alerts (`getPublicAlerts({}, { limit: 4 })`). It shows the category badge, localized district, relative date (`lib/i18n/relative-day.ts`, Sri Lanka time), report count and summary (with its own `lang`), plus loading, empty and unavailable states and the count disclaimer. No sample alerts are rendered.
- **`/detector` page:** it already used the new checker card under a `PageHeader`; UI-05 added the rest of that screen.
- **Strings:** removed the unused demo-alert strings (`recentAlerts`, `examplePattern`, `alertJob`, and others); added the `homeAlerts*` strings and `imageRemove` in en/si/ta.
- **Legacy CSS:** removed 57 hero, checker, feature, panel, tip and screenshot rules.

### UI-05 Detector input

**Branch:** `feat/ui-detector-input` · **Screen:** `scamshield_lk_detector_input`

- Page header ("Free & private check"), privacy callout (never submit OTPs…; content not retained). Remove the screen's "optional retention later" sentence; no retention feature exists.
- Filled segmented tabs; per-mode heading; "Try safe example" chip; textarea / URL input / screenshot drop zone with limits ("PNG, JPG, or WEBP up to 5 MB").
- Action row: "Analyze safely" + advisory sentence. AI consent checkbox stays.
- In Message mode, "Checking a link?" and "Have a screenshot?" helper cards that switch tabs.
- "Need more help?" cards: AI Safety Assistant, Official Help & Reporting (generic channel names only until FX-06 verifies contacts).

**Implemented (UI-05):**

- **Page body:** `components/detector-tool.tsx` has the "Free & private check" eyebrow, the screen's h1 and intro, and a privacy `Callout` ("Never submit OTPs, passwords, PINs, full card numbers, or bank account details"; content is not stored). The screen's optional-retention sentence is left out.
- **Checker, page variant:** `DetectorChecker variant="page"` adds a per-mode h2 that also labels the field (`aria-labelledby`), puts the example chip beside the heading in Message mode, and pairs "Analyze safely" with the advisory sentence. The AI consent checkbox and its reset rules are unchanged. The mode-specific privacy notice stays under the field; the "never share" line moves to the page callout. The home variant is unchanged.
- **Helper cards:** in Message mode, "Checking a link?" and "Have a screenshot?" cards switch the tab and move focus to the new field.
- **Need more help?:** a Safety Assistant card linking to `/assistant` ("AI" is dropped from the title because the assistant is often unavailable) and an Official help card that names the bank fraud line, Sri Lanka CERT and the Police cyber crime unit generically, with no numbers or links until FX-06.
- **Upload limit wording:** the existing hint ("JPEG, PNG, or WebP up to 5 MiB", plus the OCR-quality caveat) is kept instead of the screen's shorter line, because it matches the enforced limit and the caveat is required.
- **Strings:** `modeHeading*`, `advisoryNote` and `helper*` in `messages/detector.ts`, and the page copy in `detector-tool.tsx`, in en/si/ta (Sinhala and Tamil are draft).
- **Legacy CSS:** `.detector-page` and `.detector-intro` are still used by the result page; UI-06 removes them.

### UI-06 Analysis result

**Branch:** `feat/ui-detector-result` · **Screen:** `scamshield_lk_analysis_result` · **Depends on:** UI-05

- Header card: risk badge with icon and text ("High risk indicators found" / "Some warning signs" / "Inconclusive"), "This is not proof…" line, retention pill.
- "Observed signals" with "N patterns detected"; one card per signal with icon, **"What the message said"** and **"Why this may be risky"**. Both are static per-signal-code copy (new en/si/ta strings in `messages/detector.ts`); the user's text is never echoed.
- "Practical next steps" checklist from `safe_next_steps`.
- "Why this result?" accordion: limitations, rules version, OCR status, consented AI explanation.
- Actions: Check another message, Ask the assistant, "Learn about …" (signal → Academy lesson map), "Submit an anonymized report" → `/radar/report`.
- Design suspicious and inconclusive variants (screen shows only high risk) and the existing expired-result state.

**Implemented (UI-06):**

- **Header card:** `components/detector-result.tsx` shows the risk level as the h1 with its own icon tile (high risk: shield alert on error-container; suspicious: triangle on secondary-container; low-risk and inconclusive: info or question mark on a neutral tile), the "not proof" line, a "Content retention: not stored" pill and the matching retention detail (text, screenshot or consented AI explanation). Low-risk and inconclusive results use neutral styling and never say "safe".
- **OCR status:** shown as a visible callout under the header rather than only in the accordion, because an unreadable screenshot explains an inconclusive result.
- **Observed signals:** "N patterns detected" and one card per signal code with an icon, a short title, "What the message said" and "Why this may be risky". All of it is static per-code copy (`signalTitles`, `signalWhy`, `signalWhatSaid`, `signalWhyRisky` in `messages/detector.ts`); the user's text is never echoed. With no signals, an empty state says this does not mean the content is safe.
- **Practical next steps:** a checklist from `safe_next_steps`.
- **Why this result?:** an accordion with the advisory statement, the consented AI explanation (when present), the limitations and the rules version.
- **Actions:** Check another message (clears the cached result), Ask the assistant, "Learn about: <lesson category>" and Submit an anonymized report (`/radar/report`). The lesson comes from the most specific signal: fee → `fake-job`, guaranteed income → `investment-promise`, any link signal → `phishing-link`, code request or urgency → `bank-impersonation`; with no signals the link opens `/academy`.
- **Expired or unknown result:** an `EmptyState` with an h1 and a "Check another message" button.
- **Legacy CSS:** removed 41 `.detector-page`, `.detector-result-*`, `.result*`, `.ai-explanation` and `.analysis-loading/error` rules.

### UI-07 AI Safety Assistant

**Branch:** `feat/ui-assistant` · **Screen:** `scamshield_lk_ai_assistant`

- Page header ("Civic Safety Guidance"), disclaimer intro.
- Chat layout: user question bubble; assistant answer card with "General safety guidance" badge, checklist rendering, highlighted key fact, citation chips ("Reviewed: …") linking only to approved sources returned by the API, "Was this helpful?" buttons (existing aggregate feedback).
- "Already shared details or paid?" panel with numbered steps and three official channel cards (wording gated by FX-06).
- Suggested question chips that fill the composer; composer with Send; persistent "Never paste OTPs…" line. Consent checkbox stays (screen omits it).
- Unavailable state (current reality): same layout, composer disabled with the reason, recovery panel still visible. Single-turn only (**D9**).

**Implemented (UI-07):**

- **Structure:** `app/(public)/assistant/page.tsx` now only wraps `components/assistant/assistant-workspace.tsx`; page copy lives in `components/assistant/assistant-copy.ts` (en/si/ta, Sinhala and Tamil draft). The availability, consent, abstain, error and aggregate-feedback behaviour is unchanged.
- **Header and status:** "Civic safety guidance" eyebrow, "Safety Assistant" h1 (the screen's "AI" is dropped because answers are usually off) and the disclaimer intro, then an availability callout (checking, source review pending, provider disabled, ready or unreachable).
- **Conversation:** single turn (D9). After Send, the question appears as a bubble on this screen only and the composer clears; nothing is stored. The answer card has the assistant name, a "General safety guidance" badge, the answer rendered as text with lines starting "-", "*", "•" or "1." shown as a checklist, "Reviewed: <title>" citation chips (linked only when the API returns an HTTPS URL) and an accordion with the source excerpts, then the existing "Was this helpful?" buttons.
- **Highlighted key fact:** not built. The API returns plain text with no marked key fact, and picking one on the client would invent emphasis the sources did not give.
- **Composer:** suggested question chips fill the field, the Groq disclosure and per-question consent checkbox appear only when answers are enabled, and editing the question clears consent. The "Never paste OTPs…" line is always visible. When answers are off, the field and chips are disabled and the field's hint gives the reason.
- **Recovery panel:** "Already shared details or paid?" with four numbered steps and three generic official-channel entries (bank fraud line, Sri Lanka CERT, Police cyber crime unit) with no numbers or links until FX-06, plus a "Check a message instead" link (it pointed to `/` before; it now opens `/detector`). The old "Planned topics" list is replaced by the suggestions.
- **Legacy CSS:** removed 43 `.assistant-*` rules; the `.assistant-review-*` rules stay for `/assistant/review` (UI-13 scope).

### UI-08 Scam Academy catalogue

**Branch:** `feat/ui-academy-catalogue` · **Screen:** `scamshield_lk_scam_academy`

- Header pill, heading, intro; privacy callout (text depends on **D3**).
- "Continue learning" card (most recent unfinished lesson; hidden when none).
- Search input, category chip filters (replaces the select), "Showing N of M lessons".
- Lesson cards: category icon tile, "Safe simulation" badge, title, description, duration • level (from existing `duration`/`level`), status (Not started / Completed / % per **D4**), language line, Start / Resume / Review button.
- Keep the existing opt-in sync control, placed in the privacy callout.

**Implemented (UI-08):**

- **Device progress (D3):** `lib/academy/local-progress.ts` stores completed lesson IDs and the last opened lesson ID in `localStorage` (`scamshield-academy-progress`) through `useSyncExternalStore`, so the server render shows no progress and the catalogue updates after hydration and across tabs. No answers or scores are stored. Displayed completion is the union of device markers and, when sync is on, account markers. Turning sync off or deleting account progress no longer removes device markers; "Clear progress on this device" does.
- **Status (D4):** completion-only. A lesson is Completed, In progress (the last opened, unfinished lesson) or Not started; buttons read Start, Resume or Review. No percentages, because there is no step-level progress.
- **Catalogue:** `components/academy/academy-catalogue.tsx` has the eyebrow, h1 and intro, the privacy callout with the sync checkbox, delete and clear controls (or a sign-in link), the "Continue learning" card, a search field, `ToggleGroup` category chips (replacing the select), a polite "Showing N of M lessons" count, lesson cards (category icon tile, "Safe simulation" badge, category, title, goal, duration • level, status, language names with `lang` attributes, action button) and an empty state with "Clear filters".
- **Workspace:** `AcademyWorkspace` keeps the lesson, quiz and result screens and their legacy header and CSS until UI-09 and UI-10. Focus moves to the new h1 when returning to the catalogue.
- **Legacy CSS:** removed 29 catalogue rules (`.academy-card`, `.academy-grid`, `.academy-progress*`, `.academy-filters` and others).

### UI-09 Academy lesson

**Branch:** `feat/ui-academy-lesson` · **Screen:** `scamshield_lk_academy_lesson` · **Depends on:** UI-08

- Lesson header card: back link, text-size control (A-/A/A+, persisted locally), Skip lesson, duration badge, "Lesson X of Y • category", progress bar.
- Practice card: "Practice scenario — not a real offer" pill, dashed simulated-message card with fictional sender and "SIMULATED EXAMPLE" label, links rendered inert.
- "Which warning signs do you spot?" as checkbox cards with a short description each, including at least one distractor; Show hint; Submit answer.
- Feedback: result banner, per-sign explanation cards, Safe Next Steps panel, Next lesson / Skip.
- **Content work:** add per-sign descriptions, distractor options and hints for all six lessons in en/si/ta (`messages/academy.ts`); si/ta remain draft.

**Implemented (UI-09):**

- **Content:** `messages/academy-practice.ts` (beside `academy.ts`, keyed by `AcademyLessonId` and sign ID) adds a simulated channel, a description per warning sign, one distractor with its explanation, and a hint for all six lessons in en/si/ta, plus the lesson-screen strings. Sinhala and Tamil are draft. Only the phishing lesson shows the "[Link disabled in practice mode]" placeholder, because only its scenario mentions a link.
- **Lesson screen:** `components/academy/academy-lesson.tsx` has the header card (back link, A−/A/A+ `SegmentedControl`, Skip lesson, duration • level badge, "Lesson X of Y • category", h1 and goal), and a step progress bar. The bar shows lesson steps (spot, review, quiz) for this visit only; nothing is persisted (D4).
- **Practice card:** a "Practice scenario — not a real offer" callout and a dashed `figure` with "Fictional sender (example only)", the simulated channel and a "Simulated example" badge. The scenario text has no links.
- **Activity:** `CheckboxCard` options with descriptions; the distractor sits at a stable lesson-specific position. Show/Hide hint (`aria-expanded`). Submit needs at least one choice and moves focus to the feedback heading. Options lock after submit; Try again resets.
- **Feedback:** a banner (all found, or found X of Y, with a note when a distractor was picked), found/missed cards with explanations, "Not a warning sign on its own" cards for picked distractors, and a Safe next steps panel with a link to the message checker. Actions: Take the quiz (still the way a lesson is completed), Try again, and Next lesson (or Back to Scam Academy on the last lesson). Skip never marks completion.
- **Text size:** remembered on the device under `scamshield-lesson-text-size` (`lib/academy/text-size.ts`), with an in-memory fallback when storage is blocked. It scales the scenario, options, feedback and steps through `.lesson-text-sm/lg` rules in `globals.css`.
- **Not found:** an unknown lesson slug shows an `EmptyState` h1 with Back to Scam Academy.
- **Legacy CSS:** removed 8 lesson rules and trimmed 5 shared selectors; quiz and result keep theirs until UI-10. The old `spotSigns`, `checkAnswer`, `startQuiz` and `correct`/`review` strings in `academy.ts` are still present; `correct` and `review` are reused in the feedback banner, and UI-10 removes what stays unused.

### UI-10 Quiz completion

**Branch:** `feat/ui-academy-quiz` · **Screen:** `scamshield_lk_quiz_completion` · **Depends on:** UI-09

- Header row: back link, "Quiz Complete" badge.
- Score card: heading, encouragement line, `ScoreRing` with percentage plus "X out of Y" text, badge tile (**D4**), overall progress bar with private-progress note (**D3**).
- "Correctly identified" list and "Missed — gentle explanation" panel with tip; no shaming language.
- Recommended next lesson card with Retry / Continue buttons; educational-purposes disclaimer.
- Quiz answers and scores stay unpersisted.

**Implemented (UI-10):**

- **Question screen:** `AcademyQuizQuestion` in `components/academy/academy-quiz.tsx` replaces the legacy quiz markup: header card (back to lesson, lesson category and title, h1, "Question X of Y" progress bar), radio-card choices, the existing explanation shown after a choice, and Next/See my result. Focus moves to each new question. Rebuilt in this slice so the last legacy Academy CSS could be removed.
- **Completion screen:** `AcademyQuizResult` has the back link and "Quiz complete" badge; the heading and encouragement line; `ScoreRing` with a locale-formatted percentage and "X out of Y answers correct"; a practice badge named after the lesson category (D4: display only, derived on screen, not saved or shared); the device progress bar with the private-progress note (D3); and any sync message.
- **Correct and missed:** the quiz has three general questions per lesson rather than per-lesson indicators, so "Answered correctly" lists the questions answered correctly with their explanations, and "Worth another look" lists the others with the safer answer, the explanation, a reassuring line and a tip. No score-based judgement words are used, and a zero score still gets a supportive message.
- **Next step:** the first unfinished lesson after this one (wrapping) with Retry and Continue; when every lesson is complete, a "You have completed every lesson" card with Back to all lessons and Check a message. The educational disclaimer closes the page.
- **Cleanup:** the workspace no longer renders the legacy header; all remaining `.academy-*` CSS (34 rules) and 18 unused `academyCopy` keys were removed.
- **Strings:** `messages/academy-quiz.ts` (en/si/ta; Sinhala and Tamil draft).
- **Follow-up:** lesson-specific quiz questions would let the completion screen list real per-lesson indicators as in the Stitch screen; that is content work, not UI.

### UI-11 ScamRadar trends

**Branch:** `feat/ui-radar-trends` · **Screen:** `scamshield_lk_scamradar_trends`

- Header with "Report a suspicious pattern" button top-right; remove the "Back home" link.
- "Last updated / Source" strip (latest `last_reviewed_at` from the response) and the count disclaimer callout.
- Filter card with four selects; replace from/to date inputs with presets (Last 7 / 30 / 90 days, All time) mapped to `date_from`; apply on change.
- Pattern cards: category chip, "Reviewed pattern" badge, count pill, summary, district, first/last seen.
- Sidebar: "Reported patterns by district" bars computed from published alerts only (hide districts below the publication threshold); "Official Safety Guidance" links (FX-06 gate; link to Academy/Assistant until verified).
- Mobile: sidebar stacks below list.

**Implemented (UI-11):**

- **Header:** `PageHeader` with the "ScamRadar" eyebrow, existing title and intro, and "Report a suspicious pattern" as the header action. The "Back home" link is gone.
- **Freshness and disclaimer:** "Last updated: <date, time>" from the newest `last_reviewed_at` in the response (Sri Lanka time) with the source line, shown only when alerts exist, followed by the count disclaimer callout.
- **Filters:** a card with four `Field`/`Select` controls that reload on change. The date inputs are replaced by All time / Last 7 / 30 / 90 days, mapped to `date_from` as a Sri Lanka calendar date; `date_to` is no longer sent, so the invalid-range error and its strings were removed along with "Apply filters".
- **Patterns:** "Showing N patterns" (polite), then cards with category and "Moderator reviewed" badges, a "N similar community reports" pill, the summary (with its own `lang`), district, first seen (date) and last seen (relative day). Loading, error (with Try again) and empty (with Clear filters) states. The per-card "Last reviewed" date moved to the page-level "Last updated" line.
- **District panel:** totals of `report_count` per district across the alerts shown, top 8, as native progress bars; districts below 3 reports are hidden (interim rule recorded in SECURITY_AND_PRIVACY.md). The note says the figures come from the patterns shown, because the feed returns at most 50 alerts.
- **Safety guidance:** links to the bank-impersonation and phishing lessons and the assistant's recovery steps, with a note that official contact links come after FX-06.
- **Layout:** two columns from `lg`; the sidebar stacks below the list on smaller screens.
- **Legacy CSS:** removed 18 radar list rules; `.report-form` and the shared `.radar-page/.radar-shell/.radar-heading` rules stay for the report page (UI-12).

### UI-12 Report a suspicious pattern

**Branch:** `feat/ui-radar-report` · **Screen:** `scamshield_lk_report_scam_pattern` · **Depends on:** UI-11

- Back link, "Privacy-First Community Report" pill, header, warning callout (add NIC numbers to the list, as the screen does).
- Form card: category select; "Where encountered" as a toggle-button grid (radio semantics; extend channel enum only if the API supports each option, otherwise map to existing values); district (**D6**); date; language; optional description with privacy hint; evidence drop zone with redaction guidance.
- Anonymous-by-default badge, follow-up consent that reveals the contact field, existing required retention acknowledgement (**D5**), "What may be published" and "How moderation works" notes, Submit + Cancel.
- Confirmation state: thank-you card, don't-confront guidance, official channels list (FX-06 gate), "View ScamRadar trends" / "Submit another report".
- Intake-disabled state styled consistently (current reality).

**Implemented (UI-12):**

- **Header:** `BackLink` to ScamRadar, "Privacy-first community report" eyebrow, title and intro, and a danger `Callout` with the never-share list, which now names NIC numbers in en/si/ta.
- **Form:** one card using `Field`, `Select`, `Input`, `Textarea`, `ToggleGroup` (tile) and `FileDrop`, still submitted through `FormData` with the same payload and validation. "Where encountered" keeps the seven API channel values; WhatsApp, Viber and Telegram are named as examples in the "Messaging app" label and Facebook, Instagram and TikTok in "Social media", instead of adding channels the API does not accept. The screen's "Mixed / Other" language is not offered because the API accepts only en, si and ta.
- **District (D6):** optional, with "Prefer not to say" as the empty option (it used to read "All districts") and the "approximate district only" hint.
- **Consent (D5):** an anonymous-by-default badge; the follow-up checkbox reveals a required email field (email only, as the API supports); the existing required retention acknowledgement is unchanged and no research-retention option is added. "What may be published" and "How moderation works" describe the moderator-written anonymized summary.
- **Confirmation:** a card with the existing success and after-submit text, the three generic official channels (no numbers or links until FX-06), "View ScamRadar trends" and "Submit another report" (which resets the form). Focus moves to its heading.
- **Intake states:** checking (loading), closed (info, with Back to ScamRadar) and unreachable (error, with Try again) all render under the same page header.
- **Cleanup:** removed 36 `.report-*` and `.radar-*` rules (only `.radar-category` remains, for the moderation workspace) and the unused `reportBackHome` string.

### UI-13 Moderator review queue

**Branch:** `feat/ui-moderation` · **Screen:** `scamshield_lk_moderator_review_queue` · **Depends on:** UI-03 restricted shell

- Restricted header: "ScamRadar Moderator Queue", "Restricted internal workspace" badge, reviewer identity (**D7**).
- Status tabs with counts (All / Pending / Duplicate / Needs redaction / Approved) derived from the queue response; search and category/district/date filters.
- Queue table (ID, category, district, date, status chip) with keyboard row selection; detail panel to the right (stacked on narrow screens).
- Detail: header with status; **Private submitted evidence** panel (restricted styling) with inline highlighting of detected emails, phone-like numbers, long digit sequences and URLs, and per-type mask toggles. Use the existing client-side pattern detection; toggles are local and never persisted. Signed-URL evidence image as today.
- **Proposed public summary** panel with anonymisation notice; duplicate grouping select + Link; confirmation checkbox; Approve for publication / Request edits (**D8**) / Reject with reason.
- Audit timeline (fixed codes, opaque IDs, timestamps only).
- Keep existing analytics and published-alert correction/withdrawal as secondary tabs (not in screen; already implemented).

**Implemented (UI-13):**

- **Header (D7):** `PageHeader` with "Signed in as {email}" and a note that other moderators see only a short reviewer ID; restricted privacy `Callout`. The internal header keeps the "Restricted workspace" badge. Audit rows show "You" for the signed-in moderator and "Reviewer {8-character ID}" for others.
- **Sections:** `Tabs` for Review queue, Published alerts, Analytics and Audit log. Alerts, analytics (now `ProgressBar`s) and the audit table live in `components/moderation/moderation-panels.tsx`.
- **Queue:** status chips (All plus the five active statuses) with counts derived from the loaded queue, search (report ID, category, district or date), and category and district selects. Date presets are not added, because the queue already holds at most 50 retained reports. The table's ID cell is a button (`aria-current` on the open row; arrow keys move between rows). The detail panel sits to the right on large screens and stacks below on narrow ones.
- **Detail (`report-detail.tsx`):** status badge, meta, and a restricted "Private submitted evidence" panel. Emails, phone-like numbers, long digit runs and URLs are highlighted inline by `components/moderation/pii.ts`; per-type toggles mask them in the view only (React state, never stored). A note explains that names and addresses are not detected. Signed-URL evidence, consented follow-up email, possible-duplicate buttons that open the candidate, and "Draft public summary from report" are unchanged in behaviour.
- **Decisions (D8):** reason select plus Mark triaged (or Resolve duplicate), **Request edits** (maps to `needs_redaction`), Mark possible duplicate and Reject. "Add to public summary group" replaces the per-card checkbox. A per-report timeline is built from audit events for that report.
- **Publication:** `publication-panel.tsx` keeps the group rule (at least three reports), the privacy flag, preview, confirmation and retention reminder, and adds the anonymisation notice. ~~There is no per-report "Approve" and no "Link" action~~ Closed in RW-21: triaged reports have an **Approve for publication** action (a review step that publishes nothing; alerts still need a confirmed group of three or more), and **Link as a confirmed duplicate** closes a report against an original via `POST /moderation/reports/{id}/duplicate-link`. The queue also has a server-side "Received" date filter, and summaries warn about words next to a personal title.
- **Cleanup:** removed 81 `.moderation-*` and `.radar-category` rules plus the unused `.spin` animation. The `.moderation-label/-select/-error/-success` rules stay for `/assistant/review`. Seven unused moderation strings were removed and the new copy lives in `messages/moderation.ts`.

### UI-14 Sign-in and account

**Branch:** `feat/ui-auth` · **Screens:** `scamshield_lk_sign_in` (sign-in tab only unless **D1** changes)

- Heading "Sign in", optional-account explanation, info callout (what an account enables, never asks for credentials).
- Sign-in card: email, password with show/hide toggle, Sign in button, "Continue without signing in", policy links (**D10**), forgot-password handling (**D2**).
- Feedback states from the screen (signing in, incorrect credentials, success), plus not-configured state.
- `/account`: restyle with primitives following plan prompt 11 (no Stitch screen); deletion panel with destructive styling and email confirmation.

**Implemented (UI-14):**

- **Sign-in (D1, D2, D10):** `PageHeader` "Sign in" with the optional-account intro; a callout with two rows (Academy progress across devices; never asks for banking credentials, OTPs, PINs or payment details). The screen also claims accounts enable report follow-up, which is left out because follow-up uses the report's own consented email. A single card holds `Field`/`Input` for email and password, a show/hide toggle (`aria-pressed`, `aria-controls`), a full-width Sign in button and a "Continue without signing in" text link. There is no Create account tab or Forgot password link; the password hint explains how to get a reset. Policy links are hidden.
- **States:** signing in (loading), invalid input, incorrect credentials and service unavailable use `StatusMessage`; not configured disables the form with an info message. The server action now returns the submitted email (never the password) so the field is refilled after a failure. Success still redirects to the dashboard; a visitor who is already signed in sees a success message with Dashboard and Account settings links.
- **Account:** `components/auth/account-settings.tsx` replaces `account-deletion.tsx`. It has a "Signed in as" card with the data-scope note, and a danger-tone deletion card with a warning callout, audit note, email confirmation field, destructive button and Cancel. A deletion failure keeps the form with an error, a failed status check offers Try again, and success moves focus to the confirmation.
- **Cleanup:** removed 32 `.signin-*`, `.continue-guest`, `.account-delete-audit-note`, `.visually-hidden` and `.brand-mark` rules and four unused strings (`signInTitle`, `signInSubtitle`, `signInDescription`, `accountSafetyTitle`). `components/features/feature-status-page.tsx` is unused and is left for UI-15.

### UI-14b Sign-up, email verification and password reset

The product owner reversed D1 and D2 on 2026-12-12.

- **Pages:** `/sign-up` (email, password, confirmation; no Name field), `/forgot-password`, `/reset-password` and `/auth/confirm`. All use `components/auth/auth-page.tsx` (header, benefits callout) and, for sign-in and sign-up, the `AuthTabs` link pair that stands in for the screen's in-page tabs. Copy is in `messages/auth.ts` (Sinhala and Tamil draft).
- **Server actions** (`lib/auth/actions.ts`): `signUp`, `resendVerification`, `requestPasswordReset`, `updatePassword` and `confirmEmailLink`. The password rules are shared in `lib/auth/password-policy.ts`: 8–72 bytes with a letter and a number. Supabase's `weak_password` is also handled.
- **Privacy:** replies never reveal whether an email has an account. Passwords are never echoed back. After a failed submit, focus moves to the first invalid field. `next` paths are restricted to same-site relative paths (`lib/auth/redirects.ts`). Emailed links are verified only on button press. A password change signs out other sessions.
- **Sign-in:** a "Forgot password?" label action, an `email_not_confirmed` state with resend, and banners for `?verified=1` and `?link=invalid`.
- **Config:** `SITE_URL` in `.env.example`; the Supabase settings and email templates are listed in `OPERATIONS_RUNBOOK.md` step 5.
- **Header:** `SiteHeader` measures whether the brand, links and account controls fit on one row. If not (Tamil and Sinhala labels, or the wider signed-in controls), the links move to a second, wrapping row.

**Username and demo report form (2026-12-12):**

- **Username:** `UsernameField` (format check, then a `checkUsername` server action on blur) on `/sign-up` and in a new `UsernameSection` on `/account` (`loadMyProfile` / `saveUsername`). Rules live in `lib/auth/username.ts`, mirrored by the migration. Sign-up checks availability before `auth.signUp` and passes the username as user metadata; the trigger creates the profile and a uniqueness race comes back as "taken". The sign-up email field uses `autocomplete="username"` so password managers save the email as the login.
- **Demo report form:** `ReportForm mode="demo"` at `/radar/report/demo` (removed 2026-12-18 for production).

### UI-15 Cross-screen QA and cleanup

**Branch:** `chore/ui-qa`

- Responsive pass at 360, 768, 1024, 1440 px for every route; define mobile layouts the exports omit.
- Sinhala/Tamil pass: text expansion, line height, no clipped buttons or chips.
- Accessibility: keyboard-only walkthrough, screen-reader labels, focus after navigation, contrast, 44px targets, no colour-only status.
- Visual comparison against each `screen.png`; record accepted deviations (rule-driven ones above) in this doc.
- Delete remaining legacy CSS from `app/globals.css`; restyle `/assistant/review` with primitives.
- Update `FRONTEND_IMPLEMENTATION.md` and `DEVELOPMENT_STATUS.md`.

**Implemented (UI-15, code-level pass):**

- **Legacy CSS:** all of it is gone (the old `:root` palette, `.shell`, `.button*`, `.eyebrow`, `.textarea`, `.translation-notice`, `.feature-status-*`, `.moderation-*` and `.assistant-review-*`). `body` now uses the `background` and `on-surface` tokens. Only the lesson text-size rules stay unlayered.
- **`/assistant/review`:** rebuilt with `BackLink`, `PageHeader`, `StatusMessage`, a restricted `Callout`, `Card` forms with `Field`/`Input`/`Select`/`Textarea`, a fieldset for excerpts, status `Badge`s with icons, `Checkbox` confirmation and destructive buttons. Behaviour and API calls are unchanged; the proposer ID shows as an uppercase 8-character opaque ID.
- **Other cleanup:** `TranslationNotice` uses tokens and an icon; the unused `FeatureStatusPage` and its `featureUnavailable` string were deleted.
- **Accessibility (static review of the code):**
  - `Button`/`LinkButton` now wrap `icon`/`trailingIcon` in `aria-hidden`.
  - 85 bare decorative Lucide icons in feature code gained `aria-hidden="true"`; none carried a label.
  - The language switcher (`SegmentedControl` small size), skip link and the lesson's "check a real message" link now meet the 44px target. Inline links inside sentences are exempt under WCAG 2.5.8.
  - Every raw `<button>` has an explicit `type`, every `target="_blank"` link has `rel`, every image has `alt`, and no class uses a hard-coded hex colour.
  - Status badges in moderation and source review pair an icon and text with colour.
  - `<html lang>` follows the selected locale.
- **Browser pass (RW-03, 2026-12-17, Playwright + axe on the local stack):**
  - **Automated and passing in CI:** axe WCAG 2.2 AA (serious/critical) on 13 public routes × en/si/ta, plus the detector result, quiz result, report receipt and moderator queue; no sideways scrolling or cut-off control text at 360/768/1024/1440 px in all three languages; the skip link is the first Tab stop and moves focus to `<main>`.
  - **Fixed in RW-03:**
    - Lesson text-size buttons: the visible "A−/A/A+" did not match their `aria-label` (WCAG 2.5.3, axe `label-content-name-mismatch`). The names are now screen-reader-only text.
    - Tamil at 360 px scrolled sideways on `/`, `/academy` and `/radar`. `Button`/`LinkButton` now cap at `max-w-full` and wrap long labels; the `PageHeader` actions and `CardHeader` trailing slots cap at full width; the `PageHeader` title uses a 20rem flex basis (so actions wrap underneath instead of squeezing the h1) and breaks a word that is wider than the screen; the ScamRadar card date line and "last updated" line wrap.
  - **Observed, not changed:** after client-side navigation focus stays on the link that was used, and Next.js's route announcer reads the new page's h1. That is acceptable. Every page used to share one `<title>` (WCAG 2.4.2); `fix/page-titles` gives each route a localized title ("Scam Academy · ScamShield LK", the lesson name on lesson and quiz pages, the not-found heading on unknown URLs) that follows a language switch. `e2e/titles.spec.ts` checks it.
  - **Still needs people:** a manual screen-reader walkthrough with NVDA and TalkBack/VoiceOver, and a side-by-side review of the CI screenshots against each `screen.png`. Record findings here.

**Accepted deviations from the Stitch screens:**

| Screen | Deviation | Reason |
| --- | --- | --- |
| All public screens | No Privacy / Terms / Accessibility / Contact footer links | D10: no reviewed content yet |
| Detector result | No "safe" verdict, advisory wording, generic official channels without numbers | Safety rules; FX-06 verifies contacts |
| Safety Assistant | Single question and answer, no conversation history | D9 |
| Academy | Progress saved on this device only; badges are display-only | D3, D4 |
| ScamRadar trends | Districts under 3 reports hidden; no map | Small-count privacy rule |
| Report form | No research-retention consent; no "Mixed / Other" language; channels mapped to the 7 API values; district optional | D5, D6, API contract |
| Moderator queue | "Request edits" stored as `needs_redaction`; own email shown only to self; "Approve" marks a triaged report ready but publishing still happens from a reviewed group | D7, D8; RW-21 added approval, duplicate links, the date filter and name warnings |
| Sign-in / Create account | Separate `/sign-in` and `/sign-up` pages joined by a tab-style link pair instead of in-page tabs; no Name field; no report follow-up claim; no policy links | Linkable pages for emailed links; data minimisation; follow-up uses the report's own email; D10 |
| Account | No Stitch screen; built from plan prompt 11 | — |

---

## Fix track (parallel, non-styling)

| Slice | Branch | Work |
|---|---|---|
| FX-01 | `fix/detector-url-consistency` | Make in-message URL checks match `analyze_url` (subdomain shortener match, IDNA conversion, trailing-dot strip) by sharing one helper in `backend/app/features/detector/service.py`. |
| FX-02 | `fix/detector-rule-gaps` | Negation handling for urgency and income rules; review `_PAYMENT_CONTEXT` breadth; expand shortener list; run Sinhala/Tamil rules regardless of UI language hint; evaluate romanised Sinhala ("Singlish") terms with fluent reviewers. |
| FX-03 | `fix/trusted-proxy` | Already a launch gate in F-11: document and configure uvicorn `--proxy-headers` / `--forwarded-allow-ips` for the chosen host so rate limits key on the real client. |
| FX-04 | `test/api-core` | With product-owner approval for tests: pytest coverage for detector rules, URL analysis, auth verification, report validation, PII-pattern detection and publication preconditions; add to CI. |
| FX-05 | `test/frontend-core` | With approval: component tests for primitives and API response validators in `lib/api/`. |
| FX-06 | `content/official-contacts` | Verified directory of official channels (Sri Lanka CERT, Police cyber-crime reporting, bank fraud guidance) with source URLs and review date; until approved, UI shows generic channel names without numbers or links. |

## Agent brief for a UI slice

Use the template in `FEATURE_BASED_AGENT_WORKFLOW.md` and add:

1. Stitch folder and route.
2. Gap list for that screen (copy from the slice above).
3. Decisions resolved for this slice (D-numbers with the chosen option).
4. Strings to add in en/si/ta.
5. Legacy CSS classes to remove.
6. Evidence for review: screenshot of the implemented page beside `screen.png` at desktop and mobile widths, in English and one of Sinhala/Tamil.
