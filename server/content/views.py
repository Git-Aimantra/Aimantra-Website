"""Site content: the public bundle plus the superadmin editor and version history."""
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_control
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import AdminAPIView
from common.exceptions import ApiError
from common.utils import body
from content.models import ContentRevision, ContentSection
from content.services.content_service import DEFAULTS, SECTION_KEYS, check_shape, save_revision, with_defaults


def known_key(key):
    if key not in SECTION_KEYS:
        raise ApiError(404, "Unknown section.")


@method_decorator(cache_control(public=True, max_age=0, s_maxage=60, stale_while_revalidate=600), name="get")
class Content(APIView):
    """All site content in one response, cached at the edge for 60 s and then revalidated."""

    def get(self, request):
        rows = ContentSection.objects.all()
        return Response({
            "updatedAt": max((row.updated_at for row in rows), default=None),
            "sections": {row.key: row.data for row in rows},
        })


class ContentList(AdminAPIView):
    def get(self, request):
        rows = {row.key: row for row in ContentSection.objects.all()}
        return Response([
            {
                "key": key,
                "updatedAt": row.updated_at if row else None,
                "edited": bool(row and row.updated_by),
                "data": with_defaults(key, row.data if row else None),
                "stored": bool(row),
            }
            for key in SECTION_KEYS
            for row in [rows.get(key)]
        ])


class ContentDetail(AdminAPIView):
    def get(self, request, key):
        known_key(key)
        row = ContentSection.objects.filter(key=key).first()
        return Response({
            "key": key,
            "data": with_defaults(key, row.data if row else None),
            "updatedAt": row.updated_at if row else None,
            "edited": bool(row and row.updated_by),
            "defaults": DEFAULTS[key],
        })

    def put(self, request, key):
        known_key(key)
        data = body(request).get("data")
        if not isinstance(data, (dict, list)):
            raise ApiError(400, "Send the section as { data: {...} }.")
        problems = check_shape(DEFAULTS[key], data)
        if problems:
            raise ValidationError({"data": problems})
        previous = ContentSection.objects.filter(key=key).first()
        if previous and previous.data != data:
            save_revision(key, previous.data, request.user.id)
        row, _ = ContentSection.objects.update_or_create(key=key, defaults={"data": data, "updated_by": request.user.id})
        return Response({"key": key, "data": row.data, "updatedAt": row.updated_at})


class Revisions(AdminAPIView):
    """The last 20 saved versions of a section, newest first."""

    def get(self, request, key):
        known_key(key)
        rows = ContentRevision.objects.filter(key=key).order_by("-created_at", "-id")[:20]
        return Response([{"id": row.id, "createdAt": row.created_at} for row in rows])


class RevisionDetail(AdminAPIView):
    def get(self, request, key, id):
        known_key(key)
        row = ContentRevision.objects.filter(key=key, id=id).first()
        if row is None:
            raise ApiError(404, "That version no longer exists.")
        return Response({"id": row.id, "key": key, "data": with_defaults(key, row.data), "createdAt": row.created_at})
