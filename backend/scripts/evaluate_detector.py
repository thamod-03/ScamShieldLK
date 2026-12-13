"""Measure deterministic detector behavior on versioned evaluation fixtures."""

import argparse
import json
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.features.detector.service import analyze_message, analyze_url
from app.schemas.analysis import AnalysisRequest, NextStepCode, RiskLevel, UrlAnalysisRequest
from app.schemas.radar import ScamCategory

DEFAULT_CORPUS = Path(__file__).resolve().parents[1] / "evaluation" / "detector_v1.json"
FLAGGED = {RiskLevel.HIGH_RISK, RiskLevel.SUSPICIOUS}
GENERAL_NEXT_STEPS = {NextStepCode.VERIFY_INDEPENDENTLY, NextStepCode.TREAT_AS_INCONCLUSIVE}
Label = Literal["scam", "legitimate", "ambiguous"]


class Case(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str
    category: ScamCategory
    label: Label
    request: Annotated[AnalysisRequest | UrlAnalysisRequest, Field(discriminator="input_type")]
    allowed_extra_steps: set[NextStepCode] = Field(default_factory=set)


class Corpus(BaseModel):
    model_config = ConfigDict(extra="forbid")

    version: str
    source: Literal["synthetic"]
    cases: list[Case] = Field(min_length=1)


@dataclass(frozen=True)
class Outcome:
    label: Label
    risk: RiskLevel
    unexpected_next_step: bool


def rate(numerator: int, denominator: int) -> float | None:
    return numerator / denominator if denominator else None


def summarize(outcomes: list[Outcome]) -> dict[str, int | float | None]:
    scams = sum(outcome.label == "scam" for outcome in outcomes)
    legitimate = sum(outcome.label == "legitimate" for outcome in outcomes)
    true_positives = sum(
        outcome.label == "scam" and outcome.risk in FLAGGED for outcome in outcomes
    )
    false_positives = sum(
        outcome.label == "legitimate" and outcome.risk in FLAGGED for outcome in outcomes
    )
    inconclusive = sum(outcome.risk == RiskLevel.INCONCLUSIVE for outcome in outcomes)
    unexpected_next_steps = sum(outcome.unexpected_next_step for outcome in outcomes)
    return {
        "cases": len(outcomes),
        "scam_cases": scams,
        "legitimate_cases": legitimate,
        "ambiguous_cases": len(outcomes) - scams - legitimate,
        "flagged_scams": true_positives,
        "flagged_legitimate": false_positives,
        "inconclusive": inconclusive,
        "unexpected_next_steps": unexpected_next_steps,
        "precision": rate(true_positives, true_positives + false_positives),
        "recall": rate(true_positives, scams),
        "false_positive_rate": rate(false_positives, legitimate),
        "inconclusive_rate": rate(inconclusive, len(outcomes)),
        "unexpected_next_step_rate": rate(unexpected_next_steps, len(outcomes)),
    }


def evaluate(corpus: Corpus) -> dict[str, object]:
    by_language: dict[str, list[Outcome]] = defaultdict(list)
    by_category: dict[str, list[Outcome]] = defaultdict(list)
    by_language_category: dict[str, list[Outcome]] = defaultdict(list)
    rule_versions: set[str] = set()
    for case in corpus.cases:
        request = case.request
        if isinstance(request, AnalysisRequest):
            result = analyze_message(request)
        else:
            result = analyze_url(request)
        allowed_steps = GENERAL_NEXT_STEPS | case.allowed_extra_steps
        unexpected_step = bool(set(result.safe_next_steps) - allowed_steps)
        outcome = Outcome(case.label, result.risk, unexpected_step)
        language = request.language_hint
        by_language[language].append(outcome)
        by_category[case.category].append(outcome)
        by_language_category[f"{language}/{case.category}"].append(outcome)
        rule_versions.add(result.rules_version)
    return {
        "corpus_version": corpus.version,
        "corpus_source": corpus.source,
        "rule_versions": sorted(rule_versions),
        "overall": summarize([outcome for group in by_language.values() for outcome in group]),
        "by_language": {name: summarize(group) for name, group in by_language.items()},
        "by_category": {name: summarize(group) for name, group in by_category.items()},
        "by_language_and_category": {
            name: summarize(group) for name, group in by_language_category.items()
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--corpus", type=Path, default=DEFAULT_CORPUS)
    args = parser.parse_args()
    try:
        corpus = Corpus.model_validate_json(args.corpus.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, ValidationError):
        parser.error("Could not read a valid synthetic detector corpus.")
    if len({case.id for case in corpus.cases}) != len(corpus.cases):
        parser.error("Corpus case identifiers must be unique.")
    print(json.dumps(evaluate(corpus), indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
