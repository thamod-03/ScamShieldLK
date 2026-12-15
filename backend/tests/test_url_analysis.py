import pytest
from pydantic import ValidationError

from app.features.detector.service import _url_signals, analyze_url
from app.schemas.analysis import RiskLevel, SignalCode, UrlAnalysisRequest


def analyze(url: str):
    return analyze_url(UrlAnalysisRequest(input_type="url", url=url))


def codes(url: str) -> set[SignalCode]:
    return {signal.code for signal in analyze(url).signals}


@pytest.mark.parametrize(
    ("url", "signal"),
    [
        ("http://example.test/login", SignalCode.PLAIN_HTTP_URL),
        ("https://bit.ly/abc", SignalCode.SHORTENED_URL),
        ("https://www.tinyurl.com/abc", SignalCode.SHORTENED_URL),
        ("https://xn--pypal-4ve.test/", SignalCode.PUNYCODE_HOST),
        ("https://192.0.2.10/verify", SignalCode.IP_LITERAL_HOST),
        ("https://[2001:db8::1]/verify", SignalCode.IP_LITERAL_HOST),
        ("https://user:secret@example.test/", SignalCode.URL_EMBEDDED_CREDENTIALS),
    ],
)
def test_structural_signals(url: str, signal: SignalCode) -> None:
    assert signal in codes(url)


def test_unicode_host_is_reported_as_punycode() -> None:
    assert SignalCode.PUNYCODE_HOST in codes("https://pаypal.test/")  # Cyrillic "а"


def test_lookalike_shortener_suffix_is_not_matched() -> None:
    assert SignalCode.SHORTENED_URL not in codes("https://notbit.ly.example.test/")


def test_embedded_credentials_are_high_risk() -> None:
    assert analyze("https://user:secret@example.test/").risk == RiskLevel.HIGH_RISK


def test_url_without_scheme_is_treated_as_https() -> None:
    assert codes("www.example.test/page") == set()


def test_plain_url_is_inconclusive_not_safe() -> None:
    result = analyze("https://www.example.test/")
    assert result.risk == RiskLevel.INCONCLUSIVE
    assert "treat_as_inconclusive" in {step.value for step in result.safe_next_steps}


@pytest.mark.parametrize(
    "url",
    [
        "javascript:alert(1)",
        "ftp://example.test/",
        "https://example.test:99999/",
        "https://[::1/",
        "https://exa mple.test/",
    ],
)
def test_unsupported_urls_are_rejected_before_analysis(url: str) -> None:
    with pytest.raises(ValidationError):
        UrlAnalysisRequest(input_type="url", url=url)


@pytest.mark.parametrize("url", ["https://example.test:99999/", "https://[::1/", "ftp://x.test/"])
def test_malformed_links_inside_messages_do_not_crash(url: str) -> None:
    assert _url_signals(url) == set()
