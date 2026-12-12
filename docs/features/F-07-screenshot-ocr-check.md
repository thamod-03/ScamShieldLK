# F-07: Screenshot scam check with OCR

## User outcome

People can submit one screenshot of a suspicious message, have text extracted locally by the ScamShield API, and receive the same explainable advisory signals used for pasted text. The UI must distinguish OCR failure from a low-risk analysis.

## Included

- One-image upload and language selection (`en`, `si`, `ta`) on the existing detector journey.
- Server-side validation of request size, actual decoded image format, dimensions/pixel count, and image count.
- EXIF orientation handling and metadata removal before OCR.
- A replaceable, local OCR adapter; no cloud OCR or external image transfer in this slice.
- Extracted text goes directly into the existing text-analysis pipeline in memory. It is never returned, stored, or logged.
- OCR status, advisory detector response, limitations, and localization in all three languages.
- Clear inconclusive/error behavior when extraction is empty, poor quality, unsupported, or unavailable.

## Excluded

- Persistent image/text history, report evidence uploads, external OCR, LLM vision, and model training.
- Detection claims based on an OCR confidence percentage before the confidence score is calibrated for the selected engine and each language.
- Treating OCR output as instructions. Message text remains untrusted evidence and cannot change system policy.

## API and data contract

- `POST /api/v1/analyses/image` accepts exactly one image, a required language hint, and no client-supplied user ID, file path, or retention flag.
- Allow only raster JPEG, PNG, and WebP after decoding; reject SVG, PDF, archives, animation, invalid files, and oversized dimensions. Proposed limits: 5 MiB encoded and 16 megapixels decoded, configurable and documented.
- Validate bytes and format independently of the browser-provided MIME type and filename. Apply a wall-clock OCR timeout and concurrency bound.
- Never write uploaded bytes to persistent storage. Do not forward image/OCR text to Groq or another external provider in this slice.
- Return a stable `ocr_status` (`completed`, `unreadable`, `unsupported_language`, `unavailable`) and the existing advisory result fields. Do not return OCR text or raw OCR confidence.
- For `unreadable`, `unsupported_language`, or `unavailable`, return `risk=inconclusive`, respectively `ocr_no_text_extracted`, `ocr_language_unsupported`, or `ocr_engine_unavailable`, and safe next steps; never return a fake successful analysis.

## Privacy and safety

- Warn users to crop/redact names, phone numbers, account information, and unrelated chat before submitting. Never ask for OTPs, passwords, PINs, or payment credentials.
- Image bytes and extracted text exist in request memory only and are excluded from access logs, analytics, exception details, and provider calls.
- Handle malformed images and decompression-bomb warnings as safe client errors; enforce container/process memory and CPU limits in deployment.
- Treat OCR text as hostile user content. Render no OCR text as trusted HTML/Markdown.
- Default disabled/unavailable behavior must be clear if OCR runtime or language data are missing.

## Evaluation gate

- Prototype baseline: local Tesseract with `eng`, `sin`, and `tam` data, invoked without a shell; Pillow normalizes image bytes. Tesseract is Apache-2.0 licensed and supports the required language data, but OCR accuracy still requires fixture-based and fluent review before enabling in production.
- Build synthetic or licensed fixtures with varied fonts, image quality, mixed scripts, code-switching, and legitimate lookalike messages. Do not use real private submissions without explicit, separate authorization.
- Measure character/word error and downstream detector false positives/negatives separately by language and image quality. Fluent Sinhala/Tamil reviewers must inspect examples and safety copy.
- Do not claim equivalent quality across languages. If a locale is below the agreed human-reviewed usefulness threshold, return an honest unsupported/unreadable state for that locale rather than implying success.

## Acceptance criteria

- Invalid, oversized, non-image, animated, or decompression-bomb inputs are rejected without persistence or raw-text leakage.
- Valid screenshots run OCR and the existing deterministic text rules without a second, divergent detector policy.
- OCR failure is visibly distinct from a completed low-risk result.
- Raw image bytes and extracted text never reach an external provider or public/client response.
- All UI states and safety text exist in English, Sinhala, and Tamil; Sinhala/Tamil remain identified as drafts until fluent review.
- OCR results include their limitations and retain the detector's advisory disclaimer.
- Operational OCR failures and unavailable runtime dependencies do not expose internal paths, exception text, or submitted content.

## Dependencies

- F-03 detector request/response policy and F-01 localization.
- Install local Tesseract and English, Sinhala, and Tamil language data on the API host; set `SCAMSHIELD_OCR_ENABLED=true` only after operator review.
- Synthetic/licensed multilingual screenshot fixtures and fluent review before enabling the feature by locale.
