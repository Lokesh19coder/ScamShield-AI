"""Transparent preliminary scam-warning rules.

This module uses only local text and URL patterns. It does not visit URLs,
consult reputation services, or prove that content is safe or fraudulent.
"""

import re
from urllib.parse import urlparse

from schemas import AnalyzeRequest, AnalyzeResponse, DetectedIndicator


# A matched rule contributes its points once, regardless of repeated wording.
URGENT_PHRASES = re.compile(
    r"\b(?:act now|limited time (?:offer|only)|final warning|offer expires|"
    r"account (?:will be )?(?:locked|suspended|closed)|legal action|"
    r"police will|you will be arrested|last chance to claim)\b",
    re.IGNORECASE,
)
GENERIC_URGENCY = re.compile(
    r"\b(?:urgent|immediately|right away|within\s+\d+\s+(?:minutes?|hours?))\b",
    re.IGNORECASE,
)
PRESSURE_CONTEXT = re.compile(
    r"\b(?:pay|payment|fee|money|transfer|bank|account|password|otp|pin|"
    r"verify|click|claim|suspend|locked|close|cancel|expire|deadline)\w*\b",
    re.IGNORECASE,
)

# Match a request to disclose a credential, not merely a mention of one.
CREDENTIAL_REQUEST = re.compile(
    r"\b(?:send|share|provide|enter|confirm|verify|reply\s+with|disclose|"
    r"update|give|tell\s+(?:us|me)|text|email|submit|type\s+in|read\s+out)"
    r"\b.{0,55}\b(?:otp|one[- ]time password|pin|password|passcode|"
    r"bank(?:ing)? details|card details|cvv|account number)\b"
    r"|\b(?:otp|one[- ]time password|pin|password|passcode|bank(?:ing)? details|"
    r"card details|cvv|account number)\b.{0,55}\b(?:send|share|provide|enter|"
    r"confirm|verify|reply\s+with|disclose|update|give|tell\s+(?:us|me)|"
    r"text|email|submit|type\s+in|read\s+out)\b",
    re.IGNORECASE,
)
NEGATED_REQUEST = re.compile(
    r"\b(?:never|do\s+not|don't|dont|should\s+not|shouldn't|"
    r"will\s+not|won't|avoid|without)\b",
    re.IGNORECASE,
)

PRIZE_CLAIM = re.compile(
    r"\b(?:you(?:'ve| have)? won|winner|won a prize|prize money|lottery|"
    r"sweepstakes|giveaway winner|claim your (?:reward|prize))\b",
    re.IGNORECASE,
)
ADVANCE_FEE = re.compile(
    r"\b(?:processing fee|registration fee|advance payment|pay\s+(?:a\s+)?"
    r"(?:fee|deposit|charge)|upfront (?:payment|fee)|training fee|release fee|"
    r"payment to (?:claim|receive|unlock)|pay before (?:starting|joining))\b",
    re.IGNORECASE,
)

URL_PATTERN = re.compile(r"\b(?:https?://|www\.)[^\s<>\]\[{}\"']+", re.IGNORECASE)
BARE_DOMAIN_PATTERN = re.compile(
    r"(?<![@\w])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}"
    r"(?::\d+)?(?:/[^\s<>\]\[{}\"']*)?",
    re.IGNORECASE,
)
PHONE_PATTERN = re.compile(r"(?<!\w)(?:\+?\d[\d\s().-]{7,}\d)(?!\w)")
CONTACT_REQUEST = re.compile(r"\b(?:call|text|whatsapp|telegram|contact|message|dm)\b", re.IGNORECASE)
SUSPICIOUS_PATH = re.compile(
    r"/(?:login|log-in|signin|sign-in|verify|verification|secure|account|"
    r"password|confirm)(?:[-_/]|$)",
    re.IGNORECASE,
)

SHORTENER_HOSTS = {
    "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "ow.ly"
}
SUSPICIOUS_TLDS = {"zip", "mov", "click", "top", "xyz", "work", "rest", "country"}
# These common brands are used only to spot the brand name in a different host.
BRAND_DOMAINS = {
    "amazon": "amazon.com",
    "apple": "apple.com",
    "facebook": "facebook.com",
    "google": "google.com",
    "instagram": "instagram.com",
    "microsoft": "microsoft.com",
    "paypal": "paypal.com",
    "netflix": "netflix.com",
    "sbi": "sbi.co.in",
    "hdfc": "hdfcbank.com",
    "icici": "icicibank.com",
}

# Currency values are approximate screening thresholds, not financial advice.
SALARY_THRESHOLDS = {
    "$": {"day": 1000, "week": 5000, "month": 20000},
    "£": {"day": 800, "week": 4000, "month": 16000},
    "€": {"day": 900, "week": 4500, "month": 18000},
    "₹": {"day": 10000, "week": 50000, "month": 200000},
}
EARNINGS_AMOUNT = re.compile(
    r"\b(?:earn|make|salary|income|paid)\s*(?:up to\s*)?"
    r"(?P<currency>[$£€₹])?\s*(?P<amount>\d[\d,]*(?:\.\d+)?)\s*"
    r"(?P<scale>k)?\s*(?:per\s*)?(?:/\s*)?(?:a\s*)?"
    r"(?P<period>day|daily|week|weekly|month|monthly)\b",
    re.IGNORECASE,
)
GUARANTEED_EARNINGS = re.compile(
    r"\b(?:guaranteed (?:income|salary|earnings)|earn big money|"
    r"high income with no experience)\b",
    re.IGNORECASE,
)


def _matched_indicators(content: str, content_type: str) -> list[DetectedIndicator]:
    """Apply text rules with context checks that reduce common false alarms."""
    indicators: list[DetectedIndicator] = []

    # Standalone threats and deadlines count; ordinary urgency counts only
    # alongside a financial, account, security, or claim-related action.
    if URGENT_PHRASES.search(content) or (
        GENERIC_URGENCY.search(content) and PRESSURE_CONTEXT.search(content)
    ):
        indicators.append(DetectedIndicator(
            name="Urgent or threatening pressure",
            explanation="The content combines pressure or a threat with a demand or security-related action.",
            points=15,
        ))

    credential_request = False
    for match in CREDENTIAL_REQUEST.finditer(content):
        # Inspect the short lead-in to the request verb. For example, "Never
        # share your OTP" is advice, while "Send your OTP now" is a request.
        prefix = content[max(0, match.start() - 35):match.start()]
        if not NEGATED_REQUEST.search(prefix):
            credential_request = True
            break
    if credential_request:
        indicators.append(DetectedIndicator(
            name="Request for sensitive credentials",
            explanation="The content appears to ask the reader to disclose an OTP, PIN, password, or financial credential.",
            points=30,
        ))

    if PRIZE_CLAIM.search(content):
        indicators.append(DetectedIndicator(
            name="Prize or lottery claim",
            explanation="The content claims the reader won a prize, lottery, giveaway, or sweepstakes.",
            points=25,
        ))

    if ADVANCE_FEE.search(content):
        indicators.append(DetectedIndicator(
            name="Advance payment or registration fee",
            explanation="The content requests an upfront processing, registration, training, or release fee.",
            points=25,
        ))

    if content_type == "job" and _has_unrealistic_earnings(content):
        indicators.append(DetectedIndicator(
            name="Unusually high or guaranteed job earnings",
            explanation="The job offer promises unusually high earnings or guaranteed income.",
            points=25,
        ))

    if CONTACT_REQUEST.search(content) and PHONE_PATTERN.search(content):
        indicators.append(DetectedIndicator(
            name="Request to contact an unverified number",
            explanation="The content asks the reader to contact a number that has not been independently verified.",
            points=10,
        ))

    return indicators


def _has_unrealistic_earnings(content: str) -> bool:
    """Flag unusually high salary amounts, rather than every stated salary."""
    if GUARANTEED_EARNINGS.search(content):
        return True

    for match in EARNINGS_AMOUNT.finditer(content):
        amount = float(match.group("amount").replace(",", ""))
        if match.group("scale"):
            amount *= 1000
        period = match.group("period").lower()
        period = "day" if period in {"day", "daily"} else "week" if period in {"week", "weekly"} else "month"
        currency = match.group("currency") or "$"
        if amount >= SALARY_THRESHOLDS[currency][period]:
            return True
    return False


def _extract_urls(content: str, content_type: str) -> list[str]:
    """Extract explicit URLs and bare domains; accept a bare URL as URL input."""
    matches = URL_PATTERN.findall(content) + BARE_DOMAIN_PATTERN.findall(content)
    if content_type == "url" and not matches and " " not in content.strip():
        matches.append(content.strip())
    return list(dict.fromkeys(match.rstrip(".,!?;:)") for match in matches if match))


def _host_indicators(urls: list[str]) -> list[DetectedIndicator]:
    """Return one indicator per suspicious URL pattern found in the input."""
    matched: dict[str, DetectedIndicator] = {}

    def add(key: str, name: str, explanation: str, points: int) -> None:
        matched.setdefault(key, DetectedIndicator(name=name, explanation=explanation, points=points))

    for raw_url in urls:
        normalized = raw_url if "://" in raw_url else f"https://{raw_url}"
        try:
            parsed = urlparse(normalized)
            host = (parsed.hostname or "").lower().rstrip(".")
        except ValueError:
            host = ""

        if not host:
            add("invalid", "Malformed URL", "The URL could not be interpreted as a normal web address.", 20)
            continue

        is_ip_address = bool(re.fullmatch(r"\d{1,3}(?:\.\d{1,3}){3}", host))
        if is_ip_address:
            add("ip", "IP-based website address", "The link uses a numeric IP address instead of a recognizable domain name.", 25)
        is_shortener = host in SHORTENER_HOSTS
        if is_shortener:
            add("shortener", "URL shortener", "The shortened link hides its final destination. Verify the destination before opening it.", 15)

        labels = host.split(".")
        suspicious_host = False
        if "@" in parsed.netloc or host.startswith("xn--") or ".xn--" in host:
            suspicious_host = True
        if len(labels) >= 5 or (len(labels) > 1 and labels[-1] in SUSPICIOUS_TLDS):
            suspicious_host = True

        for brand, official_domain in BRAND_DOMAINS.items():
            if brand in host and host != official_domain and not host.endswith(f".{official_domain}"):
                add(
                    f"brand-{brand}",
                    "Possible deceptive brand subdomain",
                    f"The hostname includes “{brand}” but does not end in its known domain ({official_domain}).",
                    30,
                )
                suspicious_host = True

        if suspicious_host:
            add(
                "host-pattern",
                "Suspicious hostname pattern",
                "The hostname uses an unusual structure, encoding, or domain ending that merits independent verification.",
                20,
            )

        # Login/verification paths are common on legitimate sites too. Count
        # them only when paired with a suspicious hostname pattern.
        if (suspicious_host or is_ip_address or is_shortener) and SUSPICIOUS_PATH.search(parsed.path):
            add(
                "sensitive-path",
                "Sensitive login or verification URL path",
                "A login, account, or verification path is combined with a suspicious hostname pattern.",
                10,
            )

    return list(matched.values())


def _recommendations(indicators: list[DetectedIndicator]) -> list[str]:
    """Select next steps that relate to the warning indicators found."""
    names = {indicator.name for indicator in indicators}
    recommendations: list[str] = []

    if "Request for sensitive credentials" in names:
        recommendations.append("Do not share an OTP, PIN, password, or banking credential in response; contact the organization through a known official channel.")
    if "Prize or lottery claim" in names:
        recommendations.append("Verify any prize through the organizer's official contact details, and do not pay a fee to claim it.")
    if "Advance payment or registration fee" in names:
        recommendations.append("Do not pay an upfront fee until you have independently verified the organization and offer.")
    if "Unusually high or guaranteed job earnings" in names:
        recommendations.append("Verify the employer, role, and pay terms independently before sharing personal information or accepting the offer.")
    if "Urgent or threatening pressure" in names:
        recommendations.append("Pause before acting on a deadline or threat; independently contact the organization using details you find yourself.")
    if any(name in names for name in {
        "IP-based website address", "URL shortener", "Possible deceptive brand subdomain",
        "Suspicious hostname pattern", "Sensitive login or verification URL path", "Malformed URL",
    }):
        recommendations.append("Do not use the suspicious link. Navigate to the organization's official site by typing a known address yourself.")
    if "Request to contact an unverified number" in names:
        recommendations.append("Do not rely on the number in the message; find the organization's contact details independently.")
    if not recommendations:
        recommendations.append("No configured warning signs matched. This is inconclusive and does not verify that the content or website is safe.")
    return recommendations


def analyze_content(request: AnalyzeRequest) -> AnalyzeResponse:
    """Apply local rules and return a preliminary, explainable assessment."""
    indicators = _matched_indicators(request.content, request.content_type)
    urls = _extract_urls(request.content, request.content_type)
    indicators.extend(_host_indicators(urls))

    # Sum each matched rule once and cap the score at 100.
    risk_score = min(sum(indicator.points for indicator in indicators), 100)
    if risk_score >= 60:
        risk_level = "High Risk"
    elif risk_score >= 30:
        risk_level = "Medium Risk"
    else:
        risk_level = "Low Risk"

    if indicators:
        explanation = (
            f"This preliminary rule-based assessment matched {len(indicators)} "
            "configured warning indicator(s). The score reflects these rules only; "
            "it is not a guarantee or a definitive finding."
        )
    else:
        explanation = (
            "No configured warning indicators matched this content. This does not "
            "verify that a message, job offer, or website is legitimate or safe."
        )

    return AnalyzeResponse(
        risk_score=risk_score,
        risk_level=risk_level,
        detected_indicators=indicators,
        explanation=explanation,
        recommendations=_recommendations(indicators),
    )
