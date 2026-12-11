# F-03 Text Scam Detector

## User outcome
A visitor can submit one suspicious text message and receive an explainable, advisory result with safe next steps.

## Scope
- Analyze message text using deterministic, versioned indicators in the FastAPI service.
- Return signal codes, an advisory risk label, safe next-step codes, and limitations.
- Localize result presentation in English, Sinhala, and Tamil.
- Send data only after the user presses Analyze. Do not persist input, log its content, or call an LLM/provider.
- Keep screenshot analysis unavailable until its own slice. URL checks are delivered separately in F-04.

## Out of scope
- URL reputation lookups, URL-only analysis, OCR, machine-learning classification, LLM explanations, accounts, or saved history.
- Claims that an item is safe or definitely fraudulent.

## Acceptance criteria
- POST /api/v1/analyses validates type, text length, and language.
- The API does not echo input in result or validation error, store it, or send it to an external provider.
- Responses use stable signal/limitation/next-step codes and one of high_risk, suspicious, low_risk, or inconclusive; no confidence percentage.
- No matching rule yields inconclusive, never low_risk.
- The UI has loading, result, and generic failure states and never reports success when the API is unreachable.
- Screenshot analysis remains unavailable with clear copy. URL checks use the separate F-04 endpoint.
- UI states plainly where the text is processed and that it is not stored; warns against submitting credentials.
- Sinhala/Tamil output remains marked draft pending fluent review.
- Docs/status describe actual behavior and remaining limitations.

## Data contract
Request: input_type=message, text (1-5000 characters), language_hint (en|si|ta).
Response: risk, signal codes, next-step codes, limitation codes, rules_version, retention=not_stored.

## Privacy and safety
The request body exists only in process memory for the synchronous analysis. Do not log request bodies, raw text, URLs, credentials, or excerpts. Do not perform network access based on submitted content. Rule matches are indicators, not proof.
