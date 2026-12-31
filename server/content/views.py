"""Site content: the public bundle plus the superadmin editor and version history."""
from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import AdminAPIView
from common.exceptions import ApiError
from common.utils import body
from content.models import ContentRevision, ContentSection
from content.services.content_service import DEFAULTS, SECTION_KEYS, check_content, save_revision, with_defaults


def known_key(key):
    if key not in SECTION_KEYS:
        raise ApiError(404, "Unknown section.")


@method_decorator(never_cache, name="get")
class Content(APIView):
    """All site content in one response. Never cached, so an admin save is live on the next page load."""

    def get(self, request):
        rows = ContentSection.objects.all()
        return Response({
            "updatedAt": max((row.updated_at for row in rows), default=None),
            "sections": {row.key: with_defaults(row.key, row.data) for row in rows},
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
        payload = body(request)
        data = payload.get("data")
        if not isinstance(data, (dict, list)):
            raise ApiError(400, "Send the section as { data: {...} }.")
        problems = check_content(key, data)
        if problems:
            raise ValidationError({"data": problems})

        expected = None
        check_version = "updatedAt" in payload
        if check_version and payload["updatedAt"] is not None:
            try:
                expected = parse_datetime(payload["updatedAt"]) if isinstance(payload["updatedAt"], str) else None
            except ValueError:
                expected = None
            if expected is None:
                raise ApiError(400, "Send a valid updatedAt value.")
            if timezone.is_naive(expected):
                raise ApiError(400, "Send a valid updatedAt value.")

        with transaction.atomic():
            previous = ContentSection.objects.select_for_update().filter(key=key).first()
            if previous is None:
                # Create the row inside the transaction so concurrent first saves also serialize.
                created, was_created = ContentSection.objects.get_or_create(
                    key=key, defaults={"data": data, "updated_by": request.user.id}
                )
                if was_created:
                    if check_version and expected is not None:
                        raise ApiError(409, "This section was changed by someone else. Your edits are still in the form.")
                    return Response({"key": key, "data": created.data, "updatedAt": created.updated_at})
                previous = ContentSection.objects.select_for_update().get(key=key)

            if check_version and expected != previous.updated_at:
                raise ApiError(409, "This section was changed by someone else. Your edits are still in the form. Copy them or reload the section before saving again.")
            if previous.data != data:
                save_revision(key, previous.data, request.user.id)
            previous.data = data
            previous.updated_by = request.user.id
            previous.save(update_fields=["data", "updated_by", "updated_at"])
            row = previous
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
