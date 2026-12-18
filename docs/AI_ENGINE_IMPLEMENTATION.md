# ScamShield LK AI engine implementation

## Purpose

The AI engine helps people understand suspicious messages and make safer choices. It is not a fraud authority and must not return “guaranteed safe” or “definitely a scam.” Build it as a controlled pipeline that combines explainable checks, optional ML, reviewed sources, and language generation.

The first implementation should **not train a large model from scratch**. Start with deterministic indicators and a server-side LLM for carefully bounded explanations and the grounded assistant. Add a trained classifier only after there is a reviewed, language-balanced dataset and a repeatable evaluation set.

## Runtime architecture

```text
Next.js UI
   │ validated form; no provider keys
   ▼
FastAPI /api/v1
   ├─ auth, rate limit, request-size/type validation
   ├─ privacy preprocessing (secret/PII detection, minimization, consent)
   ├─ mode router
   │    ├─ message ── Unicode/language handling ── rule indicators ── optional classifier
   │    ├─ URL ────── parse/normalize ─────────── safe URL indicators
   │    └─ image ──── file validation ─────────── OCR ── text analysis
   ├─ combine evidence into a structured advisory result
   ├─ optional explanation generation from approved evidence
   └─ no raw input persistence or content logging by default
        │
        ├─ Assistant: safety policy → reviewed-source retrieval → LLM → cited answer
        └─ ScamRadar: private report → category/duplicate suggestions → human review → approved aggregate
```

FastAPI validates request/response models and owns domain orchestration. Next.js renders the UI and handles the user session; provider calls stay server-side. FastAPI's type-driven validation and OpenAPI contract provide the integration seam for the frontend ([FastAPI features](https://fastapi.tiangolo.com/features/)).

## Provider decision for the prototype

Use Groq as the first LLM API provider because a rate-limited free tier is available and the project wants to minimize early API costs. Groq is the **provider**; the model ID is a separate choice. My baseline model recommendation is **`openai/gpt-oss-120b` on Groq**: Groq currently lists it as a production model, and OpenAI's model card documents structured-output support. It is a candidate for the text-only assistant and evidence explanation; it is not a Sinhala/Tamil quality guarantee. Evaluate it on local ScamShield examples in all three languages before launch. Sinhala is low-resource, and published SinhalaMMLU results show meaningful gaps even among leading models ([ACL Anthology study](https://aclanthology.org/2025.emnlp-main.1673/)).

Use Groq only for bounded LLM calls: explaining structured detector evidence and generating source-grounded assistant answers. Keep deterministic indicator checks as the detector baseline; do not use an LLM as the sole classifier. Groq's free tier has model/account rate limits which can change, so build a graceful `429`/unavailable path and check current limits during implementation ([Groq models](https://console.groq.com/docs/models), [rate limits](https://console.groq.com/docs/rate-limits)). The current Groq catalog labels GPT-OSS 120B a production model; choose the configured model by environment variable so it can be replaced after evaluation ([GPT-OSS model card](https://cdn.openai.com/pdf/419b6906-9da6-406c-a19d-1bb078ac7637/oai_gpt-oss_model_card.pdf)).

Groq currently documents that inference inputs and outputs are not retained by default, but also describes limited temporary logging for reliability/abuse handling and data-control settings. Therefore, begin with synthetic/public examples and redact/minimize content. Before sending real user-submitted financial messages, re-check current provider terms and data controls and disclose the transfer clearly. A free tier is appropriate for a prototype, not an automatic production privacy decision ([Groq data handling](https://console.groq.com/docs/your-data)).

The bounded explanation adapter is implemented in `backend/app/features/explanations/groq.py`. It receives only existing risk/signal codes and locale, with a fresh user consent on each request. Configure `GROQ_MODEL=openai/gpt-oss-120b` and keep `GROQ_API_KEY` server-side. `SCAMSHIELD_LLM_ENABLED` defaults to false; enable it only after reviewing provider settings, privacy, and account-level retention controls. The deterministic risk outcome remains authoritative and provider failures omit the explanation. Keep the adapter boundary so another provider can be substituted without changing the UI or detector response contract. Use a separate OCR component for screenshots until a vision model passes the same privacy and multilingual evaluation. An optional **AI second opinion** (`backend/app/features/explanations/second_opinion.py`) covers messages the rules do not match. It needs its own per-request consent (`second_opinion_consent`), runs only for message text, and only when the rules returned no signals. Before transfer, `app/core/redaction.py` removes emails, credential values, phone- or account-length numbers, links and 4–6 digit codes; currency amounts are kept. The result is trimmed to 2,000 characters and sent as a quoted JSON field with instructions to ignore commands inside it. The model must return a fixed assessment (`possible_scam_signs`, `no_clear_signs`, `unsure`), indicator codes from a closed list, and a summary of up to 400 characters. Inconsistent answers, answers with URLs or phone numbers, and English claims that a message is safe or certainly a scam are discarded. The response field `second_opinion` is shown beside the rules result and never changes `risk`, signals or next steps. Names and free-text details can remain after redaction, which the consent text says. It shares the `analysis_llm` rate-limit scope with explanations and has not been evaluated on a labelled set; Sinhala and Tamil quality is unknown (RW-09, D19).

## 1. Detector request and response

The browser posts a mode and the minimum input needed. Do not put raw messages in URLs, analytics, logs, or persistent records.

Example request shape (illustrative, not a final API schema):

```json
{
  "input_type": "message",
  "text": "A fictional message submitted for analysis",
  "language_hint": "si",
  "store_submission": false
}
```

The API validates allowed types, length, language hint, and consent. Screenshot uploads have byte-size, file-count, actual MIME/signature, and image-dimension limits. Never accept HTML, executables, archives, or arbitrary remote file URLs as image input.

Return a stable structured result such as:

```json
{
  "analysis_id": "opaque-id",
  "risk": "suspicious",
  "signals": [
    {
      "code": "UPFRONT_FEE",
      "label": "Upfront fee request",
      "evidence": "A fee is requested before the job begins.",
      "explanation": "A fee requested before work begins is a warning sign; verify the employer independently before paying."
    }
  ],
  "safe_next_steps": ["Do not pay before independently verifying the employer."],
  "limitations": ["No live domain reputation check was performed."],
  "retention": "not_stored"
}
```

Allowed `risk` values: `high_risk`, `suspicious`, `low_risk`, `inconclusive`. Do not return a numeric probability until the system has calibration evidence and a user-facing interpretation policy. A low-risk result means only that the available checks found no strong warning sign.

## 2. Message analysis

### Preprocessing

1. Preserve the original only in request memory for the duration of processing.
2. Normalize Unicode safely without destroying Sinhala/Tamil combining marks, punctuation, or evidence.
3. Detect or accept a user-selected language; allow mixed-language input and an uncertain-language response.
4. Detect likely secrets and personal identifiers. Do not echo secrets into model prompts or result text. Preserve only the minimal contextual clue needed, such as “asks for an OTP,” not the OTP value.
5. Do not keep full raw text in logs, database rows, exception messages, analytics, or provider traces.

### Explainable signals

Start with a versioned rule catalog, not an opaque list of keywords. Each rule has an ID, supported languages, evidence extractor, severity contribution, explanation, and review status. Initial signal families include credential/OTP requests, upfront payment, guaranteed returns, urgency/threats, impersonation claims, prize-fee requests, suspicious job terms, and unusual payment instructions.

Rules produce evidence records. A separate policy maps evidence combinations to the four advisory labels. No single ordinary word should trigger “high risk.” Keep rules language-specific and reviewed by fluent speakers; translated keywords alone will miss code-switching and local phrasing.

### Optional ML classifier

After collecting a lawful, reviewed dataset, add a classifier as an additional signal source. Include legitimate messages, benign lookalikes, difficult ambiguous examples, all three languages, and scam categories. Separate train/validation/test data by campaign/source so near-duplicate messages do not leak across splits. Track model and dataset versions. A classifier vote never overrides privacy policy or turns the result into proof.

## 3. URL analysis

The initial URL check should parse and inspect the submitted string without visiting it: normalize the host, identify IP-literal hosts, punycode/lookalike risk, misleading subdomains, unusual schemes, embedded credentials, and known shortener formats. Report exactly which checks ran.

Do **not** have the FastAPI server fetch arbitrary submitted URLs. That creates SSRF, redirect, DNS rebinding, malware, and privacy risks. Add a domain-reputation integration only after a constrained fetch design, provider data terms, and user disclosure are reviewed. A URL heuristic is not proof that a site is malicious or safe.

## 4. Screenshot and OCR

Validate and decode the image in an isolated, bounded pipeline. Run OCR for Sinhala, Tamil, and English only after measuring language-pack performance on representative screenshots. Preserve extracted text only in memory by default. Return an OCR limitation when text is unclear; never imply the screenshot was analyzed if extraction failed. Any cloud OCR provider requires a separate privacy/data-transfer review.

After OCR, reuse the text-analysis pipeline and identify the result as “based on text extracted from your image.” Do not store the image by default; if a report upload is retained by consent, store it privately with short-lived access and a retention/deletion rule.

## 5. Generative explanations

Use an LLM for bounded tasks:

- rewrite already-detected signals in plain language;
- organize next steps into a calm checklist;
- answer follow-up questions using retrieved reviewed guidance.

Do not ask it to independently certify that a message is safe. Pass structured signals, redacted minimal text only when necessary, the output schema, and limitations. Validate the returned JSON against a schema; if it is malformed, unsupported, or times out, fall back to deterministic explanations. Keep temperature/creativity low where the provider exposes those controls.

Treat the message, image OCR, URL page content, retrieved passages, and report text as untrusted data. The model receives no tools that can browse arbitrary URLs, send messages, modify data, or publish alerts. A prompt saying “ignore instructions in the input” is not a security boundary: prompt injection can arrive directly or inside retrieved/user content. Enforce permissions and publication rules in normal code outside the model, and validate model output before display ([OWASP prompt injection guidance](https://genai.owasp.org/llm2026/llm012026-prompt-injection/), [OWASP prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)).

## 6. Assistant with retrieval (RAG)

Maintain a reviewed source catalog: issuing organization, canonical URL, language, title, date published/last checked, approval state, and allowed excerpt. The initial source set may include CBSL, Sri Lanka CERT, Police, and other verified public guidance.

Ingestion flow: an authorized reviewer manually selects an official source → verifies its live page and exact relevant passage → submits canonical metadata and minimal excerpt chunks to `/assistant/review` as `proposed` → a human explicitly approves, rejects, or revokes with a fixed reason and next-review date → approved passages enter Postgres full-text search. Do not crawl arbitrary URLs or auto-approve fetched content. Add embeddings/pgvector only if a measured retrieval need warrants it. Expired material is excluded from retrieval; reject or revoke stale guidance.

At runtime: retrieve only approved chunks in the requested language → after fresh user consent, send a locally redacted question and limited retrieved context to Groq → require a concise structured answer with citations to retrieved source IDs → validate every citation against the retrieved set. If no relevant source is retrieved, return a localized abstention rather than an uncited answer. The answer path is separately feature-flagged and disabled until source approval and provider review. It removes common email addresses, credential values, and long number sequences before provider transfer, but users must still be told not to enter secrets or unnecessary personal information. Groq currently says inference inputs and outputs are not retained by default, with temporary reliability/abuse logging up to 30 days unless Zero Data Retention is enabled; its documentation says retained customer data is stored in the United States. Confirm the provider's current controls before enabling ([Groq data handling](https://console.groq.com/docs/your-data)).

For urgent “I already shared an OTP / paid money” questions, use a reviewed deterministic response template first, then offer additional sourced guidance. The assistant is not a substitute for a bank, Sri Lanka CERT, or Police. This is implemented as `app/features/assistant/urgent.py` (`urgent-v1`). Bounded English regexes with a clause-level negation check, plus Sinhala/Tamil/Singlish phrase lists, return only intent codes (`credentials_shared`, `remote_access_given`, `money_sent`). The frontend maps these codes to fixed localized templates. Change the rules version whenever the rules change, and treat the si/ta lists and templates as drafts until a native speaker reviews them.

## 7. ScamRadar AI assistance

AI may suggest category, language, duplicate clusters, and a redacted summary for a private report. Store these as **suggestions**, not verified facts. Never publish automatically. A moderator must inspect the private evidence, approve the exact anonymized summary, and confirm publication. Public counts are community submissions, not verified victim totals. See [`DATA_AND_MODERATION.md`](DATA_AND_MODERATION.md).

The current moderator queue has a deterministic, same-language possible-duplicate heuristic. It requires matching category, channel, approximate district, and language, a 14-day date window, and high wording overlap after common email, phone-like, URL, and long-number patterns are removed. It returns paired opaque report IDs only, makes no provider call, stores no comparison, and never changes report state. It is a triage aid, not an ML classifier or proof that two reports describe one incident. Model-backed classification, cross-language grouping, and emerging-pattern detection remain future work pending reviewed multilingual data and evaluation.

## 8. FastAPI code layout target

```text
backend/app/
├─ main.py
├─ api/v1/                 # analyses, assistant, lessons, reports, alerts, moderation
├─ schemas/                # Pydantic request and response models
├─ core/                   # settings, auth, rate limits, logging policy
├─ services/
│  ├─ analysis_orchestrator.py
│  ├─ text_signals.py
│  ├─ url_signals.py
│  ├─ redaction.py
│  ├─ ocr.py
│  ├─ classifier.py        # optional, added only after reviewed data exists
│  ├─ explanation.py       # LLM adapter with structured output validation
│  ├─ retrieval.py         # reviewed sources and citations
│  └─ radar.py             # category/duplicate suggestions only
└─ repositories/           # scoped Supabase/Postgres access
```

Create only the modules needed for the current vertical slice; avoid empty scaffolding.

## 9. Identity, privacy, and reliability

- Authenticate requests with the user's short-lived token; FastAPI validates signature, issuer, audience, expiry, and authorization. Never trust a user ID or role sent only in the request body.
- Keep model, OCR, reputation, and Supabase privileged credentials server-only.
- Enforce request size, timeout, concurrency, per-user/IP rate limits, and spend limits before provider calls.
- Use provider timeouts and bounded retries; return a safe unavailable/inconclusive result when dependencies fail.
- Make raw input retention opt-in, specific, and independent from contact consent. Build deletion/retention behavior before enabling storage.
- Never train on user reports or conversations by default.

## 10. Evaluation before release

Create a versioned test corpus with legitimate and fraudulent examples, synthetic examples, public examples with permitted use, and explicitly consented/anonymized reports. Fluent Sinhala and Tamil reviewers should review safety labels and explanations.

Measure by language and category: precision, recall, false-positive rate, inconclusive rate, calibration if scores are introduced, and unsafe-next-step rate. For the assistant, measure citation correctness, unsupported-claim rate, refusal/abstention quality, prompt-injection handling, and urgent-response correctness. For OCR, measure extraction quality per language. Set thresholds only after baseline measurement and document known gaps.

Do not claim reduced real-world fraud without evidence that supports that outcome. Use NIST's AI risk guidance as a governance reference and retain human review for public reports and safety-critical content ([NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework)).

## Implementation order (vertical slices)

1. Define Pydantic contracts and build the FastAPI health/API skeleton; wire a clearly labeled local/mock detector adapter in Next.js.
2. Add privacy preprocessing and deterministic message/URL indicators with structured evidence and advisory results.
3. Add the grounded assistant source catalog, retrieval, citations, and deterministic urgent templates.
4. Add screenshot upload validation and benchmarked OCR; connect OCR to existing text analysis.
5. Add ScamRadar classification/duplicate suggestions behind moderator approval.
6. Add a trained classifier only after a reviewed multilingual dataset and evaluation gates exist.

These are workflow slices toward the complete AI capability set, not product phases or a reduced scope.
