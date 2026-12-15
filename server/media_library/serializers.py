from django.conf import settings
from rest_framework import serializers

from media_library.models import Media

IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]
NO_FILE = "Choose an image to upload."


class UploadSerializer(serializers.Serializer):
    file = serializers.FileField(error_messages={"required": NO_FILE, "invalid": NO_FILE, "empty": NO_FILE})

    def validate_file(self, file):
        if file.content_type not in IMAGE_TYPES:
            raise serializers.ValidationError("Use JPG, PNG, WebP, AVIF or GIF.")
        if file.size > settings.MAX_UPLOAD_BYTES:
            raise serializers.ValidationError("File is too large.")
        return file


class MediaSerializer(serializers.ModelSerializer):
    storageKey = serializers.ReadOnlyField(source="storage_key")
    createdAt = serializers.ReadOnlyField(source="created_at")

    class Meta:
        model = Media
        fields = ["id", "storageKey", "url", "filename", "mime", "size", "createdAt"]
