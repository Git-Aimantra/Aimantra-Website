"""Load GA4 service-account credentials from environment variables."""
from __future__ import annotations

import logging
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)

TOKEN_URI = "https://oauth2.googleapis.com/token"
SCOPES = ["https://www.googleapis.com/auth/analytics.readonly"]


def _clean(value: Any) -> str:
    return value.strip() if isinstance(value, str) else ""


def normalize_private_key(value: str) -> str:
    key = _clean(value).strip('"').strip("'")
    if "\\n" in key:
        key = key.replace("\\n", "\n")
    return key


def service_account_info() -> dict[str, str] | None:
    email = _clean(getattr(settings, "GA4_CLIENT_EMAIL", ""))
    private_key = normalize_private_key(getattr(settings, "GA4_PRIVATE_KEY", ""))
    if not email and not private_key:
        return None
    if not email or "BEGIN PRIVATE KEY" not in private_key or "END PRIVATE KEY" not in private_key:
        logger.warning("GA4 credentials are incomplete or invalid.")
        return None
    return {
        "type": "service_account",
        "client_email": email,
        "private_key": private_key,
        "token_uri": TOKEN_URI,
    }


def credentials_available() -> bool:
    return service_account_info() is not None


def ga4_configured() -> bool:
    if not getattr(settings, "ON_VERCEL", False):
        return False
    return bool(_clean(getattr(settings, "GA4_PROPERTY_ID", "")) and credentials_available())
