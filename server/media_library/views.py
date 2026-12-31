"""Image uploads and the media list (superadmin)."""
from urllib.parse import unquote

from django.db import transaction
from django.db.models import Q
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from common.exceptions import ApiError
from content.models import ContentRevision, ContentSection
from content.services.content_service import DEFAULTS
from media_library.models import Media
from media_library.serializers import ListQuerySerializer, MediaSerializer, UploadSerializer
from media_library.services.storage_service import delete_file, put_file
from site_settings.models import Setting


class Uploads(AdminAPIView):
    """POST /api/admin/uploads (multipart: file, optional dir). Stores the file (AWS S3 when USE_S3=true) and returns its public URL."""

    def post(self, request):
        serializer = UploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        file = serializer.validated_data["file"]
        key, url = put_file(file, "public", serializer.validated_data["dir"])
        media = Media.objects.create(storage_key=key, url=url, filename=file.name[:200], mime=file.content_type, size=file.size)
        return Response({"id": media.id, "url": media.url, "key": media.storage_key, "filename": media.filename, "mime": media.mime, "size": media.size, "createdAt": media.created_at}, status=201)


class MediaList(AdminAPIView):
    def get(self, request):
        rows = Media.objects.order_by("-created_at", "-id")
        params = request.query_params
        if not any(name in params for name in ("q", "page", "pageSize")):
            return Response(MediaSerializer(Media.objects.order_by("-created_at")[:200], many=True).data)
        query = ListQuerySerializer(data=params)
        query.is_valid(raise_exception=True)
        values = query.validated_data
        rows = rows.filter(mime__startswith="image/")
        if values["q"]:
            rows = rows.filter(Q(filename__icontains=values["q"]) | Q(url__icontains=values["q"]))
        page, size = values["page"], values["pageSize"]
        return Response({
            "items": MediaSerializer(rows[(page - 1) * size:page * size], many=True).data,
            "total": rows.count(),
            "page": page,
            "pageSize": size,
        })


def contains_media(value, needles):
    if isinstance(value, str):
        decoded = unquote(value)
        return any(n in value or n in decoded for n in needles)
    if isinstance(value, dict):
        return any(contains_media(k, needles) or contains_media(v, needles) for k, v in value.items())
    if isinstance(value, list):
        return any(contains_media(v, needles) for v in value)
    return False


class MediaDetail(AdminAPIView):
    def delete(self, request, id):
        with transaction.atomic():
            media = Media.objects.select_for_update().filter(pk=id).first()
            if media is None:
                raise ApiError(404, "Media file not found.")
            needles = set()
            for value in (media.url, media.storage_key):
                if value:
                    needles.add(value)
                    needles.add(unquote(value))
                    if "?" in value:
                        needles.add(value.split("?", 1)[0])

            for key, data in ContentSection.objects.values_list("key", "data"):
                if contains_media(data, needles):
                    raise ApiError(409, f'This image is used in the "{key}" content section. Remove it from that section before deleting it.')
            if contains_media(DEFAULTS, needles):
                raise ApiError(409, "This image is used by the website's default content and can't be deleted.")
            if any(contains_media(v, needles) for v in Setting.objects.values_list("value", flat=True)):
                raise ApiError(409, "This image is used in the website settings and can't be deleted.")
            for key, data in ContentRevision.objects.values_list("key", "data"):
                if contains_media(data, needles):
                    raise ApiError(409, f'This image is used in the saved history of "{key}", so it was kept to allow restoring that version.')

            shared = Media.objects.exclude(pk=media.pk).filter(storage_key=media.storage_key).exists()
            if media.storage_key.startswith("private/") or media.storage_key.startswith("resumes/"):
                raise ApiError(409, "This file can't be deleted from the media library.")
            if not shared:
                delete_file(media.storage_key, "public")
            media.delete()
        return Response({"ok": True})
