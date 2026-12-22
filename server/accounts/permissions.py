from django.utils.cache import add_never_cache_headers
from rest_framework.permissions import SAFE_METHODS, BasePermission
from rest_framework.views import APIView

from accounts.authentication import AdminCookieAuthentication
from accounts.services.session_service import clear_session


class HasAdminHeader(BasePermission):
    """Changes need the X-Requested-With header a browser will not add to a cross-site form post (CSRF guard)."""

    message = "Missing admin request header."

    def has_permission(self, request, view):
        return request.method in SAFE_METHODS or request.headers.get("X-Requested-With") == "aimantra-admin"


class AdminAPIView(APIView):
    """A superadmin endpoint: needs the session cookie, is never cached, and has the signed-in admin as request.user."""

    authentication_classes = [AdminCookieAuthentication]
    permission_classes = [HasAdminHeader]

    def handle_exception(self, exc):
        response = super().handle_exception(exc)
        if response.status_code == 401 and self.authentication_classes:
            clear_session(response, getattr(self, "request", None))  # drop the stale cookie
        return response

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        add_never_cache_headers(response)
        return response
