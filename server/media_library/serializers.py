from django.conf import settings
from rest_framework import serializers

from media_library.models import Media

IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]
NO_FILE = "Choose an image to upload."


def image_matches(mime, head):
    if mime == "image/jpeg":
        return head.startswith(b"\xff\xd8\xff")
    if mime == "image/png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if mime == "image/gif":
        return head.startswith((b"GIF87a", b"GIF89a"))
    if mime == "image/webp":
        return len(head) >= 12 and head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if mime == "image/avif":
        if len(head) < 16 or head[4:8] != b"ftyp":
            return False
        size = int.from_bytes(head[:4], "big")
        end = min(len(head), size if size >= 16 else len(head))
        brands = [head[8:12]] + [head[i:i + 4] for i in range(16, end - 3, 4)]
        return any(b in (b"avif", b"avis") for b in brands)
    return False


class ListQuerySerializer(serializers.Serializer):
    q = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    page = serializers.IntegerField(min_value=1, default=1)
    pageSize = serializers.IntegerField(min_value=1, max_value=100, default=24)


class UploadSerializer(serializers.Serializer):
    file = serializers.FileField(error_messages={"required": NO_FILE, "invalid": NO_FILE, "empty": NO_FILE})
    # Optional target folder inside the bucket, e.g. "team" or "blog/covers" (letters, numbers, - and _).
    dir = serializers.RegexField(
        r"^[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*$", required=False, default="media", max_length=100,
        error_messages={"invalid": "dir may only contain letters, numbers, - and _, with / between folders."},
    )

    def validate_dir(self, value):
        if value.split("/")[0] == "private":  # private/ is where the CVs live
            raise serializers.ValidationError("dir cannot start with private.")
        return value

    def validate_file(self, file):
        if file.content_type not in IMAGE_TYPES:
            raise serializers.ValidationError("Use JPG, PNG, WebP, AVIF or GIF.")
        if file.size > settings.MAX_UPLOAD_BYTES:
            max_mb = max(1, round(settings.MAX_UPLOAD_BYTES / (1024 * 1024), 1))
            mb_label = int(max_mb) if max_mb == int(max_mb) else max_mb
            raise serializers.ValidationError(f"File is too large. Maximum size is {mb_label} MB.")
        try:
            file.seek(0)
            head = file.read(256)
        finally:
            file.seek(0)
        if not image_matches(file.content_type, head):
            raise serializers.ValidationError("The file content doesn't match a supported image of the selected type.")
        return file


class MediaSerializer(serializers.ModelSerializer):
    storageKey = serializers.ReadOnlyField(source="storage_key")
    createdAt = serializers.ReadOnlyField(source="created_at")

    class Meta:
        model = Media
        fields = ["id", "storageKey", "url", "filename", "mime", "size", "createdAt"]
