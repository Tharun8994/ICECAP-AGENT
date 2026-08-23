import re
from typing import Dict, Any, Tuple, List

PATTERNS = [
    # 1. API Keys & Cloud Credentials
    (r"AIza[A-Za-z0-9_-]{25,50}", "[REDACTED_GEMINI_API_KEY]"),
    (r"sk-[A-Za-z0-9_-]{20,}", "[REDACTED_OPENAI_API_KEY]"),
    (r"AKIA[0-9A-Z]{12,30}", "[REDACTED_AWS_ACCESS_KEY]"),
    (r"ghp_[A-Za-z0-9]{20,45}", "[REDACTED_GITHUB_TOKEN]"),
    (r"xox[baprs]-[0-9a-zA-Z]{10,48}", "[REDACTED_SLACK_TOKEN]"),
    (r"-----BEGIN (?:RSA|OPENSSH|EC|DSA)? ?PRIVATE KEY-----[\s\S]+?-----END (?:RSA|OPENSSH|EC|DSA)? ?PRIVATE KEY-----", "[REDACTED_PRIVATE_KEY]"),
    
    # 2. Database Connection Strings with Passwords
    (r"(?:postgres|postgresql|mysql|mongodb|redis|mssql):\/\/[^:\s]+:[^@\s]+@[^\s]+", "[REDACTED_DATABASE_CONNECTION_STRING]"),

    # 3. Explicit Passwords & Secrets in text
    (r"(?i)(?:password|passwd|pwd|secret|api_key|token)\s*[:=]\s*['\"]?([^\s'\"]{6,})['\"]?", "[REDACTED_CREDENTIAL]"),

    # 4. Financial & Payment Info (Credit Cards)
    (r"\b(?:\d{4}[-\s]?){3}\d{4}\b", "[REDACTED_CREDIT_CARD]"),

    # 5. National ID / SSN Patterns
    (r"\b\d{3}-\d{2}-\d{4}\b", "[REDACTED_SSN]"),
    (r"\b\d{4}\s\d{4}\s\d{4}\b", "[REDACTED_NATIONAL_ID]"),

    # 6. Phone Numbers
    (r"(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b", "[REDACTED_PHONE_NUMBER]")
]

class PIISanitizer:
    def __init__(self):
        self.rules = [(re.compile(pattern), replacement) for pattern, replacement in PATTERNS]

    def sanitize(self, text: str) -> Dict[str, Any]:
        """Scrubs sensitive tokens, passwords, and PII from text before transmission."""
        if not text:
            return {"sanitized_text": "", "redactions_count": 0, "redacted_types": [], "was_modified": False}

        sanitized_text = text
        redactions_count = 0
        redacted_types = []

        for regex, replacement in self.rules:
            matches = regex.findall(sanitized_text)
            if matches:
                redactions_count += len(matches)
                redacted_types.append(replacement.strip("[]"))
                sanitized_text = regex.sub(replacement, sanitized_text)

        return {
            "sanitized_text": sanitized_text,
            "redactions_count": redactions_count,
            "redacted_types": list(set(redacted_types)),
            "was_modified": redactions_count > 0
        }

pii_sanitizer = PIISanitizer()