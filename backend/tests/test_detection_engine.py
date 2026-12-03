"""Regression tests for rule matching and the public FastAPI contract."""

import pytest
import anyio
import httpx
from pydantic import ValidationError

from detection_engine import analyze_content
from main import app
from schemas import AnalyzeRequest


async def _async_api_request(method, path, payload=None):
    """Send an in-process request without starting a separate server."""
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        if payload is None:
            return await client.request(method, path)
        return await client.request(method, path, json=payload)


def api_request(method, path, payload=None):
    """Provide a simple synchronous helper for the test cases below."""
    return anyio.run(_async_api_request, method, path, payload)


def analyze(content_type: str, content: str):
    """Call the rules directly for focused examples."""
    request = AnalyzeRequest(content_type=content_type, content=content)
    return analyze_content(request)


def assert_score_and_level(result):
    """Keep the score bounds and configured classification thresholds aligned."""
    assert 0 <= result.risk_score <= 100
    expected = (
        "High Risk" if result.risk_score >= 60
        else "Medium Risk" if result.risk_score >= 30
        else "Low Risk"
    )
    assert result.risk_level == expected


def assert_response_schema(body):
    """Check the fields the frontend relies on being present and well formed."""
    assert set(body) == {
        "risk_score", "risk_level", "detected_indicators", "explanation", "recommendations"
    }
    assert isinstance(body["risk_score"], int)
    assert isinstance(body["risk_level"], str)
    assert isinstance(body["explanation"], str)
    assert isinstance(body["recommendations"], list)
    for indicator in body["detected_indicators"]:
        assert set(indicator) == {"name", "explanation", "points"}
        assert indicator["name"] and indicator["explanation"]
        assert isinstance(indicator["points"], int)


def test_normal_message_is_low_risk():
    result = analyze("message", "Hi, are we still meeting for lunch at 12 tomorrow?")
    assert result.risk_score == 0
    assert result.risk_level == "Low Risk"
    assert_score_and_level(result)


def test_suspicious_prize_message_matches_prize_and_fee_rules():
    result = analyze("message", "Congratulations! You won a prize. Pay a processing fee immediately.")
    names = {indicator.name for indicator in result.detected_indicators}
    assert "Prize or lottery claim" in names
    assert "Advance payment or registration fee" in names
    assert result.risk_level == "High Risk"
    assert_score_and_level(result)


def test_otp_theft_attempt_is_flagged():
    result = analyze("message", "Your account will be locked. Send us your OTP immediately.")
    names = {indicator.name for indicator in result.detected_indicators}
    assert "Request for sensitive credentials" in names
    assert "Urgent or threatening pressure" in names
    assert result.risk_score >= 30
    assert_score_and_level(result)


def test_educational_otp_warning_is_not_flagged_as_a_request():
    result = analyze("message", "Never share your OTP with anyone. Scammers may ask you for it.")
    names = {indicator.name for indicator in result.detected_indicators}
    assert "Request for sensitive credentials" not in names
    assert result.risk_score < 30
    assert_score_and_level(result)


def test_suspicious_job_offer_matches_salary_and_fee_rules():
    result = analyze(
        "job",
        "Work from home, earn $5000 per day guaranteed. Pay a registration fee before joining.",
    )
    names = {indicator.name for indicator in result.detected_indicators}
    assert "Unusually high or guaranteed job earnings" in names
    assert "Advance payment or registration fee" in names
    assert result.risk_score >= 30
    assert_score_and_level(result)


def test_ordinary_job_description_does_not_flag_normal_salary_or_remote_work():
    result = analyze(
        "job",
        "Remote customer support role with flexible hours and a salary of $5,000 per month.",
    )
    assert result.risk_score == 0
    assert result.detected_indicators == []
    assert_score_and_level(result)


@pytest.mark.parametrize(
    "url, expected_indicator",
    [
        ("http://192.0.2.44/login/verify", "IP-based website address"),
        ("https://bit.ly/claim-prize", "URL shortener"),
        ("https://paypal.account-check.xyz/login", "Possible deceptive brand subdomain"),
        ("https://secure-example.xyz/verification", "Sensitive login or verification URL path"),
    ],
)
def test_suspicious_urls_are_flagged(url, expected_indicator):
    result = analyze("url", url)
    names = {indicator.name for indicator in result.detected_indicators}
    assert expected_indicator in names
    assert result.risk_score > 0
    assert_score_and_level(result)


def test_ordinary_url_is_not_scored_only_for_existing():
    result = analyze("message", "Please read the meeting notes at https://example.com/notes")
    assert result.risk_score == 0
    assert result.detected_indicators == []
    assert "does not verify" in result.explanation
    assert_score_and_level(result)


def test_ordinary_url_input_has_no_suspicious_indicator():
    result = analyze("url", "https://example.com/about")
    assert result.risk_score == 0
    assert result.detected_indicators == []
    assert_score_and_level(result)


@pytest.mark.parametrize("content", ["", "   ", "\n\t"])
def test_empty_content_is_rejected(content):
    with pytest.raises(ValidationError):
        AnalyzeRequest(content_type="message", content=content)


def test_unsupported_content_type_is_rejected():
    with pytest.raises(ValidationError):
        AnalyzeRequest(content_type="email", content="hello")


def test_api_returns_expected_analysis_schema():
    response = api_request(
        "POST",
        "/api/analyze",
        {"content_type": "message", "content": "Send your OTP to claim the prize."},
    )
    assert response.status_code == 200
    assert_response_schema(response.json())


def test_api_returns_422_for_empty_content_and_unsupported_type():
    empty = api_request("POST", "/api/analyze", {"content_type": "message", "content": "  "})
    unsupported = api_request("POST", "/api/analyze", {"content_type": "email", "content": "hello"})
    assert empty.status_code == 422
    assert unsupported.status_code == 422


def test_existing_status_endpoints_still_work():
    assert api_request("GET", "/").json() == {"message": "ScamShield API is running"}
    assert api_request("GET", "/health").json() == {"status": "healthy"}
