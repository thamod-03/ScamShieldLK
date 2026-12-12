# ScamShield LK frontend implementation guide

This is the working checklist for completing the frontend that is still missing from the current UI prototype. The target remains the full proposal-aligned product; use coherent vertical slices to build it.

## Current frontend baseline

- `/` has the public landing page and compact embedded checker. `/detector` presents the complete message, URL, and screenshot journey using the same reusable checker component, with FastAPI-backed advisory analysis and optional consent-gated LLM explanations. Results use `/detector/[analysisId]`; the ID references a short-lived in-memory result only and does not store raw input.
- `/sign-in` uses email/password sign-in with Supabase SSR cookie sessions when project config is present. `/sign-up` creates an account that must be confirmed through an emailed link; `/forgot-password` emails a reset link that leads to `/reset-password`. Both links land on `/auth/confirm`, which uses the token only after the person presses a button. Passwordless flows are excluded. FastAPI verifies tokens; moderator routes also check a database-provisioned moderator allowlist.
- The shared header/footer and English/Sinhala/Tamil locale switch are implemented. Scam Academy has a local catalogue, direct fictional lesson and quiz routes, and opt-in progress sync. The Assistant has a consent-gated, cited answer flow that stays unavailable until sources and provider configuration are approved. ScamRadar has feed/filter and report-intake screens connected to FastAPI plus a role-checked moderation workspace; persistence and moderator actions require Supabase configuration, migrations, and role provisioning.
- The approved screen designs live in [the ScamShield LK Stitch project](https://stitch.withgoogle.com/projects/5801247247229699441); exported screens are in [`design/stitch/`](design/stitch/). `scamshield-plan.md` contains copy-ready prompts for every planned screen.
- [`UI_ALIGNMENT_WORKFLOW.md`](UI_ALIGNMENT_WORKFLOW.md) maps each Stitch screen to its route, lists the gaps and design/rule conflicts, and divides the remaining UI work and fixes into slices.

See [`DEVELOPMENT_STATUS.md`](DEVELOPMENT_STATUS.md) for the canonical implementation status.

## Target routes

| Route | Screen and key behavior |
|---|---|
| `/` | Public home; explain all four capabilities and guide users to safe actions. |
| `/detector` | Message, link, and screenshot input; privacy warning, limits, and advisory copy. |
| `/detector/[analysisId]` | Result, evidence signals, limitations, next steps, and retention state. Do not echo secrets. |
| `/assistant` | Trilingual safety chat with reviewed citations, feedback, and already-scammed help. |
| `/academy` | Searchable/filterable catalogue, page-session quiz state, and opt-in account-bound lesson completion sync with deletion. |
| `/academy/[lessonSlug]` | Safe, clearly fictional scenario and interactive warning-sign activity. |
| `/academy/[lessonSlug]/quiz` | Quiz, answer explanations, completion state, and educational disclaimer. |
| `/radar` | Approved anonymized alerts, category/district/date filters, and aggregate-count caveat. |
| `/radar/report` | Anonymous-first intake, redaction instructions, private report retention acknowledgement (90 days unless supporting an approved published summary), separate follow-up consent, and confirmation. |
| `/radar/report/demo` | Clearly labelled mock of the report form. No request, upload or storage; submit shows the confirmation with a "demo only" note. When signed in with a username, previews an option to link the report to the account by username instead of email (not available in the live form). Linked from the live form's closed/unavailable states. |
| `/sign-in` | Email/password sign-in; accounts stay optional for public use. "Forgot password?" link; resend verification when the email is not yet confirmed. No passwordless option. |
| `/sign-up` | Email, username, password and confirmation. The username is a pseudonymous handle so features such as ScamRadar can refer to the person without their email; it is checked for availability on blur and enforced unique in the database. No real name is asked for. Same response whether or not the email already has an account. Resend link. |
| `/forgot-password` | Email only; the same "if an account exists" message for every address. |
| `/reset-password` | Only with the recovery session from an emailed link; new password and confirmation; other sessions are signed out after the change. |
| `/auth/confirm` | Landing page for emailed links; verifies the token (or PKCE code) only on button press so link scanners cannot use it up. |
| `/account` | Account settings showing the signed-in email and the only saved account data (Academy progress), plus a separate account deletion panel with clear permanent-deletion warning and email confirmation; user-owned Academy progress is removed by Auth deletion cascade. |
| `/moderation` | Role-protected review queue; separate private evidence and anonymized public preview. |

Public pages go under `app/(public)/` (site header and footer from its layout); moderator and reviewer tools go under `app/(internal)/` (restricted header, `noindex`). Route groups do not change URLs, and the internal layout is not an access-control boundary.

Keep route pages thin. Feature UI lives in `components/<module>/`; shared primitives (buttons, cards, badges, callouts, status messages, tabs, form fields, progress, disclosure, timeline) live in `components/ui/` and are imported from `components/ui`. Build new and restyled screens from these primitives rather than adding page-specific CSS classes.

## Frontend work slices

1. **Shared shell and navigation:** responsive header/footer, route shells, actual locale switching and persistence, consistent page width and design tokens. Implemented for current routes; fluent translation review remains open.
2. **Detector journey:** dedicated input page, typed request/result contract, accessible validation/loading/error states, advisory result, safe sample input, limitations and next steps.
3. **Assistant journey:** chat layout, language-aware UI, citations, sensitive-input reminder, empty/loading/error states, and escalation panel.
4. **Academy journey:** catalogue, lesson scenario, quiz, result/progress. All examples are fictional and visibly marked as practice.
5. **ScamRadar journey:** public filtered feed, report form, submitted/under-review confirmation, and role-gated moderator queue with publication confirmation.
6. **Account, localization, and accessibility finish:** sign-in, sign-up with email verification and password reset, route guards, English/Sinhala/Tamil copy, responsive review, keyboard and screen-reader behavior.

These are implementation slices through one integrated product, not phases or scope reductions.

## Shared UI requirements

- Use the Stitch Civic Trust design tokens defined in the `@theme` block of `app/globals.css` (colour roles such as `primary`, `primary-container`, `surface-container-low`, `on-surface-variant`; the `display`/`headline`/`title`/`body`/`label` type scale; `font-headline` Manrope, `font-body` Inter, `font-label` Public Sans, each with Noto Sans Sinhala/Tamil fallbacks). Follow the contrast rules in [`UI_ALIGNMENT_WORKFLOW.md`](UI_ALIGNMENT_WORKFLOW.md#ui-01-token-contrast-wcag-22). Fonts are self-hosted with `next/font`; never load fonts, icons or Tailwind from a CDN.
- Build screens from `components/ui/` primitives and Tailwind token utilities. Do not add new global class rules to `app/globals.css`: unlayered rules there override utilities. The only exception is the documented lesson text-size rules. `cn()` only joins classes and does not merge conflicts, so don't pass a class that contradicts a primitive's default (e.g. `mb-0` against a built-in `mb-6`); wrap or restructure instead.
- Decorative Lucide icons need `aria-hidden="true"` (lucide-react does not add it). `Button`, `LinkButton`, `Badge`, `Callout`, `Tabs`, `ToggleGroup` and `EmptyState` wrap their `icon` props in `aria-hidden` already.
- Use semantic HTML, visible focus, labels tied to form controls, keyboard operability, useful error messages, and status announcements.
- The shared skip link targets the route's `<main id="main-content">`; each main landmark has `tabIndex={-1}` so activating the link moves keyboard focus to the page content.
- Target WCAG 2.2 AA contrast and 44px touch targets for primary controls. Never communicate risk using color alone.
- Keep language changes explicit and persistent. Do not show Sinhala/Tamil controls as working until the strings/routes actually change language.
- On mobile, put the primary action within reach, avoid horizontal overflow, and preserve readable line length.
- Keep safety instructions short, calm, and specific. Never use alarming countdowns or shame language.
- Design empty, loading, unavailable, validation, success, and failure states for every asynchronous flow.

## Frontend/API boundary

Next.js is the presentation layer. FastAPI is the domain API. Use a small typed API client in `lib/api/` and validate server responses before rendering. Do not duplicate detection policy, report moderation rules, or AI safety prompts in React. Use Next.js Route Handlers only when a browser-facing BFF/proxy is needed; Server Components should call shared server-side data/service functions rather than making an HTTP round trip to their own Route Handler.

Until FastAPI endpoints exist, use explicitly named mock adapters and fixtures. Keep demo state deterministic and visually label it. Do not add fake citations, fake reports, or fake successful sign-in.

## Definition of frontend completion

- All target routes above exist and their navigation works.
- Every proposal module has a coherent end-to-end screen journey, including failure and empty states.
- No visible action points to `#` or a placeholder when it is presented as a real action.
- English, Sinhala, and Tamil language controls change actual UI strings; safety-critical translations have fluent review.
- The UI follows the privacy, AI, data, and moderation rules in sibling docs.
- No protected moderation/evidence view is accessible by hiding navigation alone.
- `DEVELOPMENT_STATUS.md` accurately states what remains mocked versus integrated.
