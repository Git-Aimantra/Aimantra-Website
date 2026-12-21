"""The mail templates, stored as one JSON setting."""
import copy

from site_settings.models import Setting

DEFAULT_MAIL = {
    "autoReply": {
        "enabled": True,
        "subject": "We received your message, {{firstName}} — AiMantra",
        "heading": "Thank you for writing to AiMantra",
        "body": (
            "Hi {{firstName}},\n\n"
            "Thank you for contacting AiMantra. This is an automatic reply to confirm that we have received your message "
            "and that it is with our team.\n\n"
            "Someone from AiMantra will get back to you by email or phone as soon as possible — usually within one business day.\n\n"
            "Here is a copy of what you sent, for your records:\n\n"
            "{{message}}\n\n"
            "If anything is urgent, you can also reach us directly:\n"
            "Email: {{siteEmail}}\n"
            "Phone: {{sitePhone}}\n\n"
            "Warm regards,\n"
            "Team AiMantra\n"
            "The Operating System for Infrastructure Consultancies"
        ),
    },
    "adminNotify": {
        "subject": "[AiMantra] New enquiry from {{name}}{{company}}",
    },
}


def get_mail_templates():
    """The saved templates, with the defaults filling anything missing."""
    templates = copy.deepcopy(DEFAULT_MAIL)
    row = Setting.objects.filter(key="mail").first()
    if row and isinstance(row.value, dict):
        for part in templates:
            if isinstance(row.value.get(part), dict):
                templates[part].update(row.value[part])
    return templates


def save_mail_templates(templates):
    Setting.objects.update_or_create(key="mail", defaults={"value": templates})
