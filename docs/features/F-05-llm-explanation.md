# F-05 Bounded LLM Explanations

## User outcome
When explicitly enabled and separately consented to, ScamShield can turn already-detected rule codes into a short, plain-language explanation. AI output never determines risk, signal detection, or next steps.

## Provider baseline
- Provider: Groq; configured candidate: `openai/gpt-oss-120b`.
- Keep provider/model replaceable through server-only settings.
- Confirm model availability, applicable privacy/data controls, quotas, and pricing before enabling live calls.

## Safety and privacy
- The provider receives structured risk and signal codes only; never raw message text, URLs, screenshots, personal data, or retrieved page content.
- Provider calls are off by default. An explicit user consent flow and its disclosure must ship before any user-facing invocation.
- Never allow model output to change risk classification, provide URLs/phone numbers, or assert certainty.
- Validate structured output, bound time/output size, avoid logging prompts/responses, and fall back to deterministic UI copy on failures.
- No browsing, tools, or server side effects are available to the model.

## Current slice
Implement the server-only provider boundary, strict output schema, configuration, and disabled-by-default behavior. Do not expose an endpoint or call Groq until the separate consent UI and provider data disclosure are implemented and reviewed.

## Acceptance criteria
- API key is read only from backend environment and has no `NEXT_PUBLIC_` exposure.
- Provider adapter accepts only stable risk/signal codes and locale.
- Model output is schema-validated and bounded; all errors become a safe unavailable result without logging sensitive data.
- AI remains disabled by default and the F-03/F-04 rule results work without provider configuration.
