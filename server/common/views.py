from django.db import connection
from django.http import JsonResponse
from rest_framework.response import Response
from rest_framework.views import APIView

from common.exceptions import ApiError


def not_found(request, exception=None):
    return JsonResponse({"detail": "Not found."}, status=404)


class ThrottledAPIView(APIView):
    """A public view with one throttle; a blocked request gets that throttle's message."""

    def throttled(self, request, wait):
        raise ApiError(429, self.get_throttles()[0].message)


class Health(APIView):
    def get(self, request):
        try:
            connection.ensure_connection()
            db = True
        except Exception:
            db = False
        return Response({"ok": True, "db": db})
