from rest_framework import serializers

from enquiries.models import Enquiry


class ContactSerializer(serializers.Serializer):
    type = serializers.CharField(max_length=40, required=False, allow_blank=True)
    name = serializers.CharField(
        max_length=120, error_messages={"required": "Please enter your name.", "blank": "Please enter your name."}
    )
    email = serializers.EmailField(
        max_length=200,
        error_messages={
            "required": "Please enter a valid email address.",
            "blank": "Please enter a valid email address.",
            "invalid": "Please enter a valid email address.",
        },
    )
    company = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")
    phone = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")
    message = serializers.CharField(
        max_length=5000,
        error_messages={"required": "Please tell us a little about your project.", "blank": "Please tell us a little about your project."},
    )
    source = serializers.CharField(max_length=200, required=False, allow_blank=True)
    website = serializers.CharField(required=False, allow_blank=True)  # honeypot: real visitors leave it empty
    elapsed_ms = serializers.FloatField(required=False)  # how long the form was open, to spot bots


class EnquiryListQuerySerializer(serializers.Serializer):
    status = serializers.ChoiceField(["all", "unread", "read"], default="all")
    q = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    page = serializers.IntegerField(min_value=1, default=1)
    pageSize = serializers.IntegerField(min_value=1, max_value=100, default=25)


class EnquirySerializer(serializers.ModelSerializer):
    adminMailStatus = serializers.ReadOnlyField(source="admin_mail_status")
    replyMailStatus = serializers.ReadOnlyField(source="reply_mail_status")
    mailError = serializers.ReadOnlyField(source="mail_error")
    readAt = serializers.ReadOnlyField(source="read_at")
    createdAt = serializers.ReadOnlyField(source="created_at")

    class Meta:
        model = Enquiry
        fields = [
            "id", "type", "name", "email", "company", "phone", "message", "meta", "status",
            "adminMailStatus", "replyMailStatus", "mailError", "readAt", "createdAt",
        ]
