"""Ratchet on the synthetic evaluation corpus: a change must not make the baseline worse.

Raise the floors when the detector improves; see docs/DETECTOR_EVALUATION.md.
"""

from scripts.evaluate_detector import DEFAULT_CORPUS, Corpus, evaluate


def test_detector_does_not_regress_on_corpus() -> None:
    corpus = Corpus.model_validate_json(DEFAULT_CORPUS.read_text(encoding="utf-8"))
    overall = evaluate(corpus)["overall"]
    assert overall["unexpected_next_steps"] == 0
    assert overall["flagged_scams"] >= 7
    assert overall["flagged_legitimate"] <= 2
