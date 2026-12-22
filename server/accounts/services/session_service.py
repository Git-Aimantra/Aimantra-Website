"""Passwords (bcrypt) and the admin session cookie (HS256 JWT)."""
import time
from urllib.parse import urlparse

import bcrypt
import jwt
from django.conf import settings

MIN_PASSWORD_LENGTH = 10
# Checked when the email is unknown, so a sign-in takes the same time either way.
DUMMY_HASH = "$2b$12$jL8hv05Q.8/E3ThlR4OsfeUtBE0iPdPo98flSa3zNw4Ve3iMW5r32"


def hash_password(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt(12)).decode()


def verify_password(password, password_hash):
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:
        return False


LOOPBACK_HOSTS = {"localhost", "127.0.0.1"}


def _cookie_host(host):
    host = (host or "").lower()
    return "loopback" if host in LOOPBACK_HOSTS else host


def cookie_flags(request=None):
    """Same-site Lax for local/admin-on-API-host; None+Secure when the page origin is another site."""
    secure = settings.COOKIE_SECURE
    samesite = "Lax"
    if request is not None:
        origin = request.headers.get("Origin") or ""
        origin_host = _cookie_host(urlparse(origin).hostname)
        request_host = _cookie_host((request.get_host() or "").split(":")[0])
        if origin_host and request_host and origin_host != request_host:
            secure = True
            samesite = "None"
    return secure, samesite


def issue_session(response, admin, request=None):
    now = int(time.time())
    token = jwt.encode(
        {"sub": str(admin.id), "v": admin.token_version, "iat": now, "exp": now + settings.JWT_TTL_SECONDS},
        settings.JWT_SECRET,
        algorithm="HS256",
    )
    secure, samesite = cookie_flags(request)
    response.set_cookie(
        settings.ADMIN_COOKIE_NAME,
        token,
        max_age=settings.JWT_TTL_SECONDS,
        httponly=True,
        secure=secure,
        samesite=samesite,
        path="/api",
    )
    return token


def clear_session(response, request=None):
    _, samesite = cookie_flags(request)
    response.delete_cookie(settings.ADMIN_COOKIE_NAME, path="/api", samesite=samesite)
