# Detector evaluation

From `backend/`, run the following command. It calls the deterministic message and URL analyzers in-process and prints an aggregate JSON report. It needs the normal locked backend dependencies and makes no network requests.

```powershell
uv run --locked python -m scripts.evaluate_detector
```

The default [corpus](../backend/evaluation/detector_v1.json) contains fictional examples across the seven product categories. Use `--corpus` to select another fixture file with the same schema. Keep real messages, private reports, and personal data out of the fixtures. The Python 3.12 CI job is configured to upload the report as a non-blocking artifact. `backend/tests/test_detector_evaluation.py` blocks a change that makes the baseline worse: it requires 0 unexpected next steps, at least 6 of 7 scam cases flagged and at most 2 legitimate cases flagged. Tighten these floors when the rules improve.

## English baseline

Corpus `detector-v1` and rules `text-rules-v6` / `url-rules-v2`. v4 only normalizes Unicode before matching and v5 adds delivery-fee phrases that no `detector-v1` case uses; v6 adds the "new number asking for money" signal, which now flags the previously missed impersonation case (`other-01`, which is allowed the "do not pay upfront" step).

| Cases | Flagged scams | Flagged legitimate examples | Inconclusive | Unexpected guidance |
|---:|---:|---:|---:|---:|
| 21 | 7 of 7 | 2 of 7 | 9 of 21 | 0 of 21 |

Precision is approximately 78% and recall 100% on the labelled English fixtures (v5: 75% and 86%). Seven scam cases are too few to read 100% as real-world recall. High-risk and suspicious results count as flags. Ambiguous cases count toward inconclusive and guidance rates. Precision, recall, and false-positive rate use the known scam and legitimate labels. The report groups cases by language hint, category, and their combination. Each fixture uses the same language hint as its written language.

Before v6 the missed case was an impersonation message requesting a transfer without a recognised fee or credential phrase. The legitimate cases flagged were a library deadline and an HTTP status URL using a literal IP address. Unexpected guidance counts cases with a next-step code outside that fixture's allowlist. Use this signal to direct human review of the advice and its wording.

## Screenshot OCR local check (2026-12-17)

Tesseract 5.4.0 with `tessdata_best` `eng`/`sin`/`tam` on Windows, using fictional SMS-style screenshots rendered at 2× (`local-ocr-v2`).

| Screenshot | Result | Note |
|---|---|---|
| Tamil fee + urgency | Advance payment + urgency | Matched only after the fixes below |
| Sinhala fee + urgency (19 px and 28 px text) | Urgency only | Tesseract read ත as න ("ගාස්තුව" → "ගාස්නුව"), so the fee phrase did not match |
| English "do not share" line + OTP request | High risk, credential request | Checks that joining lines does not widen negation |
| English redelivery fee + `http://` link | High risk: advance payment, plain-HTTP link, urgency | Was plain-HTTP link + urgency only; `text-rules-v5` recognises redelivery fees (RW-08) |
| Blank | Unreadable, inconclusive | |

Fixed in `text-rules-v4` / `local-ocr-v2`:

- Tamil OCR (and some keyboards) put U+200C after a pulli, which split every Tamil phrase. Text is now NFC-normalized and U+200B/U+200C/U+2060/U+FEFF are removed before matching; U+200D is kept because Sinhala needs it.
- OCR text breaks where the screenshot wrapped (and Tesseract on Windows ends lines with `\r\n`), so phrases across a line break never matched. Both readings are now analyzed (lines as clause boundaries, and wrapped lines joined) and the more cautious result is kept, so a "do not share" line cannot negate a request on the next line.
- The OCR result reported `text-rules-v1`; it now reports the real rules version.

Still open: Sinhala recognition accuracy (consider image upscaling/binarization or a different model, measured on a reviewed set), and a reviewed screenshot corpus in all three languages before OCR is enabled for users (RW-10, D19).

## Groq explanation and Safety Assistant local check (2026-12-17)

Groq `openai/gpt-oss-20b` (the configured model), local Supabase, fictional inputs. Assistant sources were three local-only test records (publisher "ScamShield LK local test (not a real source)", `https://example.test/...` URLs) proposed and approved through the reviewer API for this check only (revoke them, or reset the local database, afterwards). They are not real guidance and must never be approved outside a local stack.

| Check | Result |
|---|---|
| AI explanation, en/si/ta, with consent | Returned in 1.4–5 s; only risk, signal codes and language were sent |
| AI explanation without consent, or inconclusive result | No provider call |
| Assistant, short keyword questions (en/si/ta) | Cited answers |
| Assistant, natural questions ("Should I share my OTP with a caller from my bank?", Sinhala and Tamil equivalents) | Abstained before the fix, cited answers after |
| Assistant, unrelated question (income tax) | Abstained, no provider call |
| Assistant, question containing an OTP-like number and a phone number | Answered; the redacted values were not echoed |
| `/assistant` page in English and Tamil | Answer, citation chip and excerpts shown; Tamil shows the draft-translation notice |

Fixed:

- Groq's edge returned 403 (error 1010) for Python's default `urllib` User-Agent. Provider calls now send `ScamShieldLK-API/1.0` (`app/core/groq.py`).
- `gpt-oss` models spent most of the 350–600 token budget on reasoning, so answers were cut off (`finish_reason: length`) and Sinhala/Tamil failed JSON validation. Calls to `openai/gpt-oss*` now send `reasoning_effort: low` and `include_reasoning: false`, token caps are 1,500 (explanations) and 2,000 (assistant), and the response size cap is 32 KB.
- Retrieval required every question word to appear in one excerpt, so nearly every natural question abstained. Migration `202612170018_assistant_search_terms.sql` matches on meaningful words instead (see F-06).
- The detector result now says the AI explanation is written by an AI model from the listed signals, can contain mistakes and does not change the result.

Still open: Sinhala and Tamil retrieval matches exact words only, so differently inflected forms can miss; generated Sinhala and Tamil answers have not had fluent review; real sources need the D19 approver and the source packet.

These results describe a small fictional corpus. Expand to independent legitimate lookalikes and scams before setting performance thresholds. Record Sinhala and Tamil baselines only after fluent reviewers label the examples and review the guidance. Include permitted public examples once their reuse terms and provenance are recorded.
