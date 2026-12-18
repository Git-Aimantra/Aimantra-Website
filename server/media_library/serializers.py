from django.conf import settings
from rest_framework import serializers

from media_library.models import Media

IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]
NO_FILE = "Choose an image to upload."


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
        return file


class MediaSerializer(serializers.ModelSerializer):
    storageKey = serializers.ReadOnlyField(source="storage_key")
    createdAt = serializers.ReadOnlyField(source="created_at")

    class Meta:
        model = Media
        fields = ["id", "storageKey", "url", "filename", "mime", "size", "createdAt"]
