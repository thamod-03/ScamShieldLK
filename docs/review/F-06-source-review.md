# F-06 source review packet

**State: proposed; not approved for assistant answers.** Updated 2026-12-12. Official-domain search results exposed useful content for several candidate sources, but direct page retrieval still failed. Search snippets and cached extracts are discovery evidence only. A human must verify the live page, its date, exact excerpt, language parity, and any contact details before ingestion.

## Proposed initial source set

| ID | Publisher and source | Language / coverage proposed | Review notes |
|---|---|---|---|
| CBSL-SCAM-PROOF | Central Bank of Sri Lanka, [Be Scam Proof](https://www.cbsl.gov.lk/be-scam-proof) | English; campaign overview, scam patterns, credential protection, independent verification | Use the consolidated campaign page as the discovery link instead of pinning the candidate to v3. CBSL's index exposes v4; direct-page review and exact language/version matching remain required. Do not treat campaign report routes as universal scam contacts. |
| CBSL-FIU-AWARENESS | CBSL Financial Intelligence Unit, [Public awareness notice](https://www.cbsl.gov.lk/en/node/13675) | English; fake employment and parcel-fee scams; verify before remitting; credential disclosure risk | Published 2022-12-12. Review current relevance. FIU contact numbers need separate current verification before display. |
| CBSL-SCAM-PUBLICATION | CBSL, [Public Awareness publications index](https://www.cbsl.gov.lk/en/publications/other-publications/public-awareness) | Sinhala, Tamil and English editions of *Financial Scams: The Hell Underneath the Heaven* | Index says published December 2023; exact PDFs/passages not yet reviewed. Candidate multilingual source, pending fluent review. |
| POLICE-FRAUD-ONLINE | Sri Lanka Police, [Public Advisory on Internet-Based Financial Frauds Using Social Media Platforms](https://www.police.lk/?p=16635) | English; unknown job/income offers, credentials, suspicious apps/links/QR codes, transfers to unknown accounts | Official content is indexed. Verify live page and date. |
| POLICE-INSTITUTION-IMPERSONATION | Sri Lanka Police, [Emerging online financial scams using reputable institutions' names](https://www.police.lk/?p=21963) | English; impersonation, remote-access apps/screen sharing, credentials, bank notification after suspected fraud | Official content is indexed. Verify date and wording; Headquarters details are not a victim hotline. |
| POLICE-FAKE-POLICE | Sri Lanka Police, [Public Advisory on Financial Scams Using Fake Police Identities on Social Media](https://www.police.lk/?p=25259) | English; threats impersonating Police/CBSL, pressured transfers, credentials, official verification | Official content is indexed and includes a CCID contact. Contact listings differ across official advisories and the current telephone index; do not hard-code an advisory number before role/scope review. |
| CBSL-TA-SCAM-PROOF | CBSL, [Tamil Be Scam Proof campaign page](https://www.cbsl.gov.lk/ta/node/20665) | Tamil; credential safety and independent verification | Indexed title appears legacy (“v1”), while page content contains campaign material. Check page date and correspondence with English; not yet confirmed as a direct translation. |

The CBSL index confirms a trilingual scam-awareness booklet, but no Sinhala PDF passage has been reviewed yet. Do not imply English content is an official Sinhala/Tamil translation. Fluent review of localized summaries remains required.

## Approval requested

For each source, please confirm **approve**, **reject**, or **revise**. Suggested initial coverage: credential requests, institution/police impersonation, fake job/advance-fee and parcel-fee offers, suspicious links/apps, and high-level next steps after suspected money or credential loss. Until approval and live human review, source status stays `proposed`, retrieval returns no answer, and the assistant must not cite or paraphrase these candidates as approved guidance.

## Research findings (not source approval)

- CBSL's Be Scam Proof page covers scam patterns, credential protection, independent verification, and category-specific reporting routes. Do not generalize its report contacts into a universal scam hotline.
- The 2022 FIU notice describes fake employment and parcel-fee schemes and warns against sending money or disclosing credentials without verification.
- Sri Lanka Police advisories describe institution impersonation, remote-access apps and screen sharing, suspicious links/apps/QR codes, and notifying a financial institution after suspected fraud.
- A Police fake-identity advisory lists a Computer Crime Investigation Division contact. Verify it against the current official directory before displaying it.

## Retrieval check — 2026-12-12

The latest official-domain search results support the following candidate coverage, but do **not** satisfy the direct-page review gate:

- CBSL FIU notice `CBSL-FIU-AWARENESS` displays a publication date of 12 December 2022. Its indexed page describes false overseas-job and parcel-duty claims and advises verification before sending money to unknown accounts. Treat it as dated awareness material, not current reporting instructions.
- Sri Lanka Police advisory `POLICE-FRAUD-ONLINE` discusses job and income offers, secret account information, unknown apps/extensions/QR codes, and transfers to unknown accounts. Its indexed text points to government-approved employment institutions; reviewers should verify this advice against current SLBFE information before turning it into a link or instruction.
- Sri Lanka Police advisory `POLICE-INSTITUTION-IMPERSONATION` describes remote-access applications and screen sharing, recommends notifying the financial institution after suspected fraud, and advises independently checking suspicious links/apps.
- Sri Lanka Police advisory `POLICE-FAKE-POLICE` includes reporting guidance and a CCID contact in indexed text. Do not ingest or display that number until a reviewer verifies it in the current official directory and confirms its scope.
- CBSL's Be Scam Proof search result exposed a Tamil campaign page with general credential-protection and verification guidance. It does not establish that the English, Sinhala, and Tamil pages are aligned editions. Review each language page independently.

Direct `open` attempts for the CBSL and Police pages above returned inaccessible-page errors on this check. No excerpts have been entered into the source catalog, and no source approval decision has been made. Before ingestion, an authorized reviewer should open each page manually, record its current title/date and a short exact passage, confirm the passage in the requested language, and set a review-due date. Exclude phone numbers from the first source batch unless their directory entry and intended purpose are separately confirmed.

## Ingestion requirements after approval

Record canonical URL, publisher, title, publication/update date (if stated), access/review date, language, exact relevant section, reviewer, approved topic tags, and next review date. Store only necessary excerpts. Keep fetched page content as untrusted data; never execute embedded instructions. Re-check links and content before publication.

## Freshness check — 2026-12-12

The official-domain index now exposes the CBSL [Be Scam Proof v3 campaign page](https://www.cbsl.gov.lk/en/be-scam-proof-v3) and its [Tamil-language campaign page](https://www.cbsl.gov.lk/ta/node/20768). Search results also show a newer Be Scam Proof v4 entry, so do not assume v3 is the latest campaign version or treat language pages as equivalent. A reviewer must open the current language pages, identify their actual version/date, and compare relevant passages before proposing excerpts.

The [Sri Lanka Police Media Division bulletin dated 18 January 2026](https://www.police.lk/wp-content/uploads/2026/01/Media-on-2026.01.18-at-1710-_compressed.pdf) contains Sinhala, Tamil, and English sections about fraudulent transfers, fake employment/prize/legal claims, credential theft, and suspicious links. The English text is extractable, but the Sinhala text returned by search has obvious OCR corruption; do not ingest extracted Sinhala/Tamil text without visual and fluent review. The bulletin includes several investigation-specific reporting contacts. A separate older Police advisory gives a different CCID contact, so contact details are not stable across these candidate pages. Exclude all phone numbers from the initial Assistant source set and direct users to the live official source until each number's intended service, scope, and currency is separately confirmed.

These findings update source discovery only. The packet remains **proposed; not approved**. No candidate excerpt or contact detail should be added to the retrievable catalog based on search results alone.

### Version correction

The latest official CBSL search results show a Be Scam Proof v4 entry dated 11 September 2026 and a consolidated [Be Scam Proof campaign page](https://www.cbsl.gov.lk/be-scam-proof). The older v3 URL remains indexed, and the previously listed Tamil v1 page is not evidence of current language parity. The consolidated campaign page is now the English discovery link; this does not assert that it is an approved or stable excerpt source. Direct retrieval of the CBSL and Police pages failed in this review, so a human must confirm current title/version, language equivalents, exact wording, and review dates on the official pages.

Search-index content for the campaign page describes general verification and credential-protection themes and displays current scam alerts. It also shows category-specific reporting routes and a hotline identified for inquiries. Do not copy those contacts into the Assistant or present them as universal fraud-reporting channels. Any eventual excerpt must be short, dated, scoped, linked to the live official page, and assigned a review date.

## Help-contact discovery — 2026-12-12

The following official pages expose candidate help routes. Search-indexed page content is not sufficient by itself to publish a phone number; inspect the live page before adding any direct contact to the product.

| Candidate | Official source and stated scope | Product handling |
|---|---|---|
| CBSL Financial Consumer Relations Department (FCRD) | [CBSL contact page](https://www.cbsl.gov.lk/en/contact-us) lists FCRD under complaints on entities regulated by CBSL and labels 1935 as an inquiries hotline. It labels +94 11 247 7966 “Inquiries Only”. The [FCRD page](https://www.cbsl.gov.lk/fcrd) and [official complaint form](https://www.cbsl.gov.lk/sites/default/files/cbslweb_documents/fcrd_complaint_submission_form_e.pdf) describe the department's financial-consumer complaint role. | If approved, present only for complaints about a CBSL-regulated financial provider; explain that 1935 is for inquiries and link to the complaint instructions. It is not an emergency or universal scam-reporting line. |
| Sri Lanka Police Computer Crime Investigation Division (CCID) | [Sri Lanka Police telephone index](https://www.police.lk/?page_id=1301) lists the CCID Officer in Charge and official email. A [Police online-crime advisory](https://www.police.lk/?p=19857), [fake-identity scam advisory](https://www.police.lk/?p=25259), and [18 January 2026 bulletin](https://www.police.lk/wp-content/uploads/2026/01/Media-on-2026.01.18-at-1710-_compressed.pdf) expose different CCID contacts and role titles. | Prefer linking to the current Police telephone index, where users can confirm the role and number. Do not choose between the differing advisory numbers without live review. This is a Police reporting route, not bank fraud reversal or guaranteed recovery. |
| Police Emergency Service 119 | [Sri Lanka Police emergency page](https://www.police.lk/?page_id=1334) lists 119 as the Police Emergency Service; a [Police advisory](https://www.police.lk/?p=18161) says to use it only when an immediate Police response is required. | Do not surface as the default financial-scam reporting contact. If included in an emergency panel, label the immediate-response scope clearly and link to the Police page. |

All direct page retrievals remain subject to live human confirmation and product-owner review. These candidates are not active in the Assistant, and no contact details have been seeded into the source catalog.
