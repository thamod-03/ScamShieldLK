# F-08 Scam Academy

## User outcome
Visitors can explore short lessons, inspect fictional scam scenarios, practice spotting warning signs, and complete a knowledge quiz.

## Delivered slice
- Catalogue with lesson search and topic filters.
- Deep links for `/academy/[lessonSlug]` and `/academy/[lessonSlug]/quiz`; internal lesson/quiz navigation updates the URL while keeping unfinished answers in page memory only.
- Keyboard focus moves to the new screen heading after lesson, quiz, result, and browser-back transitions.
- Six fictional practice lessons covering fake jobs, bank impersonation, delivery fees, investment schemes, prize messages, and phishing.
- Interactive signal spotting, safe-action feedback, three-question quiz, score, answer review, retry, and next lesson.
- English, Sinhala, and Tamil copy. Sinhala and Tamil remain drafts and the global translation notice stays visible.
- Signed-in learners can opt in to cross-device lesson completion sync; anonymous learning stays session-only.
- The progress record contains only lesson slug, completion time, and consent time. Quiz answers and scores remain transient.
- Learners can withdraw sync consent and delete saved progress; account deletion cascades to these records.
- Synced completion markers remain until the learner deletes them or the account is deleted; the opt-in control explains deletion behavior.

## Safety and privacy
- Every scenario is labelled fictional practice and has no real names, phone numbers, links, or financial account details.
- Never present quiz completion or score as a guarantee that a person can detect every scam.
- Content is general awareness education, not financial, legal, or incident-response advice.
- Never require an account to access lessons or complete quizzes. Persist progress only after explicit opt-in; never save unfinished answers, quiz selections, or scores.

## Editorial review
Initial safety themes are consistent with public CBSL and Sri Lanka Police guidance. These candidate references are for internal editorial review; the product owner retains approval of official sources and public citations:
- CBSL, [Public awareness on defrauding individuals through scam calls, text messages, email messages and social media networks](https://www.cbsl.gov.lk/en/node/13675).
- Sri Lanka Police, [Public advisory on internet-based financial frauds using social media platforms](https://www.police.lk/?p=16635).
- CBSL, [Awareness on financial scams and phishing emails](https://www.cbsl.gov.lk/en/node/4450), including advance-fee prize claims.
- Sri Lanka Police, [Public advisory on financial scams using fake Police identities](https://www.police.lk/?p=25259), including malicious links and requests for confidential details.

Have Sri Lankan financial-safety reviewers validate scenario wording and a fluent speaker review Sinhala/Tamil before describing the content as reviewed or authoritative.

## Follow-up
- Add approved source links and reviewed lessons after product-owner and editorial review.
- Apply the ordered Academy migrations and configure Supabase before enabling cross-device sync; verify RLS and deletion against a real project before production.
- Add reviewed official source links within lessons and expand content beyond the six initial topics.
