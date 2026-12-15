# Detector evaluation

From `backend/`, run the following command. It calls the deterministic message and URL analyzers in-process and prints an aggregate JSON report. It needs the normal locked backend dependencies and makes no network requests.

```powershell
uv run --locked python -m scripts.evaluate_detector
```

The default [corpus](../backend/evaluation/detector_v1.json) contains fictional examples across the seven product categories. Use `--corpus` to select another fixture file with the same schema. Keep real messages, private reports, and personal data out of the fixtures. The Python 3.12 CI job is configured to upload the report as a non-blocking artifact. `backend/tests/test_detector_evaluation.py` blocks a change that makes the baseline worse: it requires 0 unexpected next steps, at least 6 of 7 scam cases flagged and at most 2 legitimate cases flagged. Tighten these floors when the rules improve.

## English baseline

Corpus `detector-v1` and rules `text-rules-v3` / `url-rules-v2`.

| Cases | Flagged scams | Flagged legitimate examples | Inconclusive | Unexpected guidance |
|---:|---:|---:|---:|---:|
| 21 | 6 of 7 | 2 of 7 | 10 of 21 | 0 of 21 |

Precision was 75% and recall was approximately 86% on the labelled English fixtures. High-risk and suspicious results count as flags. Ambiguous cases count toward inconclusive and guidance rates. Precision, recall, and false-positive rate use the known scam and legitimate labels. The report groups cases by language hint, category, and their combination. Each fixture uses the same language hint as its written language.

The missed case was an impersonation message requesting a transfer without a recognised fee or credential phrase. The legitimate cases flagged were a library deadline and an HTTP status URL using a literal IP address. Unexpected guidance counts cases with a next-step code outside that fixture's allowlist. Use this signal to direct human review of the advice and its wording.

These results describe a small fictional corpus. Expand to independent legitimate lookalikes and scams before setting performance thresholds. Record Sinhala and Tamil baselines only after fluent reviewers label the examples and review the guidance. Include permitted public examples once their reuse terms and provenance are recorded.
