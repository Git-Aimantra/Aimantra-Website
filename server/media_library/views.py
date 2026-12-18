"""Image uploads and the media list (superadmin)."""
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from media_library.models import Media
from media_library.serializers import MediaSerializer, UploadSerializer
from media_library.services.storage_service import put_file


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
        return Response(MediaSerializer(Media.objects.order_by("-created_at")[:200], many=True).data)
