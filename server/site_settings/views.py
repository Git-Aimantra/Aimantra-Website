"""Mail templates (visitor auto-reply, admin notification subject) and their preview."""
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from common.utils import body, flatten_errors
from content.services.content_service import get_site
from enquiries.services.mail_service import mail_status, render_admin_notify, render_auto_reply
from site_settings.serializers import MailTemplatesSerializer
from site_settings.services.settings_service import get_mail_templates, save_mail_templates

SAMPLE_ENQUIRY = {
    "id": 0,
    "type": "contact",
    "name": "Priya Sharma",
    "email": "priya@example.com",
    "company": "Example Pvt Ltd",
    "phone": "+91 90000 00000",
    "message": "Service: Web Application Development\nBudget: Not sure yet\n\nWe need a portal for our field teams.",
}


def read_templates(request):
    """The templates sent as {"templates": {...}}; field errors use dotted keys such as "autoReply.subject"."""
    serializer = MailTemplatesSerializer(data=body(request).get("templates", {}))
    if not serializer.is_valid():
        raise ValidationError(flatten_errors(serializer.errors))
    return serializer.validated_data


class MailSettings(AdminAPIView):
    def get(self, request):
        return Response({"templates": get_mail_templates(), "status": mail_status()})

    def put(self, request):
        templates = read_templates(request)
        save_mail_templates(templates)
        return Response({"templates": templates, "status": mail_status()})


class MailPreview(AdminAPIView):
    """Renders the templates with sample data so the admin can preview them."""

    def post(self, request):
        templates = read_templates(request)
        site = get_site()
        return Response({
            "autoReply": render_auto_reply(templates["autoReply"], SAMPLE_ENQUIRY, site),
            "adminNotify": render_admin_notify(templates["adminNotify"], SAMPLE_ENQUIRY, site),
        })
