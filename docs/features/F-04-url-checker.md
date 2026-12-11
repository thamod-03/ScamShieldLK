# F-04 URL Checker

## User outcome
Visitors can submit one suspicious web address and receive advisory structural warning signs.

## Scope and safety
- Accept an HTTP(S) URL or a bare hostname; normalize a bare hostname to HTTPS for parsing.
- Inspect syntax and host indicators locally: HTTP scheme, known shorteners, punycode, IP literal, embedded user information.
- Never resolve DNS, follow redirects, fetch pages, query reputation services, or log/retain the submitted URL.
- Reuse F-03 result codes and render localized guidance. Keep screenshot analysis unavailable.
- Reject unsupported schemes, malformed values, whitespace/control characters, and overly long input without reflecting the value in errors.

## Contract
`POST /api/v1/analyses/url` accepts `input_type=url`, `url` (1–2048 characters), and `language_hint` (`en|si|ta`). Response uses the F-03 structured analysis contract and `retention=not_stored`.

## Acceptance criteria
- URL structural checks are performed by FastAPI without network access.
- No matching warning is `inconclusive`; never label a URL safe.
- UI exposes URL entry, loading, result, and generic failure states; message and URL submissions remain distinct.
- User is told the URL is not opened and reputation is not checked.
- English, Sinhala, and Tamil presentation exists; non-English is marked as draft awaiting fluent review.
