"""The mail templates, stored as one JSON setting."""
import copy

from site_settings.models import Setting

DEFAULT_MAIL = {
    "autoReply": {
        "enabled": True,
        "subject": "Thanks for contacting AiMantra, {{firstName}}",
        "heading": "We've received your message",
        "body": (
            "Hi {{firstName}},\n\nThank you for reaching out to AiMantra. Your enquiry has reached our team and we'll get back "
            "to you by email or phone shortly.\n\nFor reference, here is what you sent:\n\n{{message}}\n\nWarm regards,\nTeam AiMantra"
        ),
    },
    "adminNotify": {"subject": "New website enquiry from {{name}}"},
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
