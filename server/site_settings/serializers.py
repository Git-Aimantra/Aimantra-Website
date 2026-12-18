from rest_framework import serializers


class AutoReplySerializer(serializers.Serializer):
    enabled = serializers.BooleanField()
    subject = serializers.CharField(max_length=200, error_messages={"required": "Subject is required.", "blank": "Subject is required."})
    heading = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    body = serializers.CharField(max_length=10000, error_messages={"required": "Body is required.", "blank": "Body is required."})


class AdminNotifySerializer(serializers.Serializer):
    subject = serializers.CharField(max_length=200, error_messages={"required": "Subject is required.", "blank": "Subject is required."})


class MailTemplatesSerializer(serializers.Serializer):
    autoReply = AutoReplySerializer()
    adminNotify = AdminNotifySerializer()
