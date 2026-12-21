"""Passwords (bcrypt) and the admin session cookie (HS256 JWT)."""
import time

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


def issue_session(response, admin):
    now = int(time.time())
    token = jwt.encode(
        {"sub": str(admin.id), "v": admin.token_version, "iat": now, "exp": now + settings.JWT_TTL_SECONDS},
        settings.JWT_SECRET,
        algorithm="HS256",
    )
    response.set_cookie(
        settings.ADMIN_COOKIE_NAME,
        token,
        max_age=settings.JWT_TTL_SECONDS,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="Lax",
        path="/api",
    )


def clear_session(response):
    response.delete_cookie(settings.ADMIN_COOKIE_NAME, path="/api", samesite="Lax")
