# F-05 Bounded LLM Explanations

## User outcome
When explicitly enabled and separately consented to, ScamShield can turn already-detected rule codes into a short, plain-language explanation. AI output never determines risk, signal detection, or next steps.

## Provider baseline
- Provider: Groq; configured candidate: `openai/gpt-oss-120b`.
- Keep provider/model replaceable through server-only settings.
- Confirm model availability, applicable privacy/data controls, quotas, and pricing before enabling live calls.

## Safety and privacy
- The provider receives structured risk and signal codes only; never raw message text, URLs, screenshots, personal data, or retrieved page content.
- Provider calls are off by default. Every request must carry a fresh explicit consent; no consent is stored.
- The disclosure identifies Groq and the United States processing location, explains that Groq may temporarily retain inputs/outputs for up to 30 days for reliability or abuse monitoring unless account-level Zero Data Retention is enabled, and names the exact derived fields sent.
- Never allow model output to change risk classification, provide URLs/phone numbers, or assert certainty.
- Validate structured output, bound time/output size, avoid logging prompts/responses, and fall back to deterministic UI copy on failures.
- Apply a per-IP shared database rate limit before provider calls. Local development uses the in-process fallback only when Supabase storage is not configured; production fails closed if shared limiting is unavailable.
- No browsing, tools, or server side effects are available to the model.

## Current slice
The server-only provider boundary, capability endpoint, explicit per-request consent checkbox, data-transfer disclosure, strict output schema, and disabled-by-default behavior are implemented. Raw message and URL inputs never enter the explanation adapter. A separate **AI second opinion** (2026-12-18) is the one path that sends message text: it requires its own consent, runs only when the rules matched nothing, sends only a redacted, trimmed copy, returns closed-list codes plus a bounded summary, and never changes the risk result (see `AI_ENGINE_IMPLEMENTATION.md`). URLs and screenshots are never sent. Live calls still require the operator to enable the feature and configure a server-side API key.

## Acceptance criteria
- API key is read only from backend environment and has no `NEXT_PUBLIC_` exposure.
- Capability discovery exposes only whether the operator enabled the provider and configured a key.
- User-facing calls require a per-request consent boolean and never retain consent.
- Provider adapter accepts only stable risk/signal codes and locale.
- Model output is schema-validated and bounded; all errors become a safe unavailable result without logging sensitive data.
- AI remains disabled by default and the F-03/F-04 rule results work without provider configuration.
