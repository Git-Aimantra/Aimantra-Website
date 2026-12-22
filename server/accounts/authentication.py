import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication

from accounts.models import Admin
from common.exceptions import ApiError


class AdminCookieAuthentication(BaseAuthentication):
    """Signs the request in from the httpOnly session cookie (a JWT that carries the admin id and token version)."""

    def authenticate(self, request):
        header = request.headers.get("Authorization") or ""
        token = header[7:].strip() if header.lower().startswith("bearer ") else ""
        if not token:
            token = request.COOKIES.get(settings.ADMIN_COOKIE_NAME)
        if not token:
            raise ApiError(401, "Not signed in.")
        try:
            claims = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
            admin = Admin.objects.get(pk=int(claims["sub"]), token_version=claims["v"])
        except (jwt.InvalidTokenError, KeyError, ValueError, Admin.DoesNotExist):
            raise ApiError(401, "Session expired. Please sign in again.")
        return admin, token
