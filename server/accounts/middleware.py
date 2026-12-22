"""Mark cross-site admin cookies as Partitioned so Chrome still stores them."""
from django.conf import settings


class PartitionedAdminCookieMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        name = settings.ADMIN_COOKIE_NAME
        morsel = response.cookies.get(name)
        if not morsel or str(morsel.get("samesite", "")).lower() != "none":
            return response
        header = morsel.OutputString()
        if "Partitioned" not in header:
            header += "; Partitioned"
        del response.cookies[name]
        response["Set-Cookie"] = header
        return response
