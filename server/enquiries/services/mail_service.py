"""Contact-form mail: renders the auto-reply and the admin notification and sends them over AWS SES or Gmail SMTP."""
import logging
import re

from django.conf import settings
from django.core.mail import EmailMultiAlternatives, get_connection
from django.utils.html import escape

log = logging.getLogger("aimantra")


def mail_configured():
    if not settings.MAIL_ENABLED:
        return False
    if settings.MAIL_TRANSPORT == "console":
        return True
    if settings.MAIL_TRANSPORT == "ses":
        return bool(settings.MAIL_FROM_EMAIL and settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY)
    return bool(settings.GMAIL_USER and settings.GMAIL_APP_PASSWORD)


def mail_configuration_help():
    if not settings.MAIL_ENABLED:
        return "Email delivery is disabled. Set MAIL_ENABLED to true on the server."
    if settings.MAIL_TRANSPORT == "ses":
        return "Set MAIL_FROM_EMAIL, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and ADMIN_NOTIFY_EMAIL on the server."
    return "Set GMAIL_USER, GMAIL_APP_PASSWORD and ADMIN_NOTIFY_EMAIL on the server."


def mail_status():
    return {
        "enabled": settings.MAIL_ENABLED,
        "transport": settings.MAIL_TRANSPORT,
        "configured": mail_configured(),
        "configurationHelp": mail_configuration_help(),
        "from": settings.MAIL_FROM_EMAIL or None,
        "adminTo": settings.ADMIN_NOTIFY_EMAIL or None,
    }


def fill(template, values, html=False):
    """Replaces {{name}}-style placeholders (unknown ones become empty)."""
    return re.sub(
        r"\{\{\s*(\w+)\s*\}\}",
        lambda m: escape(values.get(m.group(1), "")) if html else values.get(m.group(1), ""),
        template or "",
    )


def text_to_html(text):
    return "".join(
        f'<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#33415c;">{paragraph.replace(chr(10), "<br>")}</p>'
        for paragraph in re.split(r"\n{2,}", escape(text))
    )


def template_values(enquiry, site):
    name = enquiry["name"].strip()
    return {
        "name": name,
        "firstName": name.split()[0] if name else "there",
        "email": enquiry["email"],
        "company": enquiry["company"],
        "phone": enquiry["phone"],
        "message": enquiry["message"],
        "siteName": "AiMantra",
        "siteEmail": site.get("email") or "",
        "sitePhone": site.get("phone") or "",
    }


def mail_logo_url():
    """
    Same horizontal logo as the website nav. Prefer a public https URL so Gmail/Outlook can load it
    (S3 site assets, optional MAIL_LOGO_URL, or the live PUBLIC_SITE_URL).
    """
    override = (getattr(settings, "MAIL_LOGO_URL", None) or "").strip()
    if override.startswith("https://"):
        return override
    bucket = getattr(settings, "AWS_STORAGE_BUCKET_NAME", "") or ""
    domain = getattr(settings, "AWS_S3_CUSTOM_DOMAIN", "") or ""
    if bucket and domain:
        return f"https://{domain}/site/logo-horizontal.png"
    site = (settings.PUBLIC_SITE_URL or "").rstrip("/")
    if site.startswith("https://"):
        return f"{site}/logo-horizontal.png"
    return ""


def branded_html(heading, body_html, site):
    """The branded email shell (table layout, so it renders in Gmail and Outlook)."""
    logo_src = mail_logo_url()
    if logo_src:
        logo = (
            f'<a href="{escape((settings.PUBLIC_SITE_URL or "https://aimantra.co").rstrip("/"))}" style="text-decoration:none;">'
            f'<img src="{escape(logo_src)}" width="168" height="31" alt="AiMantra" '
            'style="display:block;border:0;height:auto;max-width:168px;width:168px;"></a>'
        )
    else:
        logo = (
            '<span style="font-size:22px;font-weight:700;letter-spacing:.04em;color:#ffffff;">'
            '<span style="color:#f06a6e;">Ai</span>MANTRA</span>'
        )
    contact = " &middot; ".join(escape(site[k]) for k in ("email", "phone", "address") if site.get(k))
    title = f'<h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;color:#0e1a2e;">{escape(heading)}</h1>' if heading else ""
    return (
        '<!doctype html><html><body style="margin:0;padding:0;background:#eef1f6;font-family:Poppins,Segoe UI,Arial,sans-serif;">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f6;padding:32px 12px;"><tr><td align="center">'
        '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;">'
        f'<tr><td style="background:#0e1a2e;padding:26px 32px;">{logo}</td></tr>'
        '<tr><td style="height:3px;background:linear-gradient(90deg,#f06a6e 0 34%,#7aa7ee 34% 100%);background-color:#7aa7ee;font-size:0;line-height:0;">&nbsp;</td></tr>'
        f'<tr><td style="padding:32px 32px 12px;">{title}{body_html}</td></tr>'
        '<tr><td style="padding:18px 32px 28px;border-top:1px solid #e6eaf1;font-size:12px;line-height:1.6;color:#7a869c;">'
        f'AiMantra &middot; Websites, apps &amp; custom software{"<br>" + contact if contact else ""}</td></tr>'
        "</table></td></tr></table></body></html>"
    )


def subject_line(template, values):
    return re.sub(r"[\r\n]+", " ", fill(template, values))[:200]


def render_auto_reply(template, enquiry, site):
    values = template_values(enquiry, site)
    return {
        "subject": subject_line(template["subject"], values),
        "html": branded_html(fill(template["heading"], values), text_to_html(fill(template["body"], values)), site),
        "text": fill(template["body"], values),
    }


def render_admin_notify(template, enquiry, site):
    values = template_values(enquiry, site)
    # So "{{company}}" in the subject can read as " · Acme" or disappear when empty.
    values["company"] = f" · {enquiry['company']}" if enquiry.get("company") else ""
    details = [("Name", enquiry["name"]), ("Email", enquiry["email"]), ("Company", enquiry.get("company") or ""), ("Phone", enquiry["phone"]), ("Type", enquiry["type"])]
    details = [(label, value) for label, value in details if value]
    rows = "".join(
        f'<tr><td style="padding:6px 12px 6px 0;color:#7a869c;font-size:13px;vertical-align:top;">{label}</td>'
        f'<td style="padding:6px 0;color:#0e1a2e;font-size:14px;">{escape(value)}</td></tr>'
        for label, value in details
    )
    admin_url = f"{settings.PUBLIC_SITE_URL}/admin/enquiries/{enquiry['id']}"
    body_html = (
        '<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#33415c;">'
        "A new message arrived from the AiMantra website contact form.</p>"
        f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px;">{rows}</table>'
        '<p style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7a869c;">Message</p>'
        + text_to_html(enquiry["message"])
        + f'<p style="margin:8px 0 18px;"><a href="{escape(admin_url)}" style="display:inline-block;background:#0e1a2e;color:#ffffff;'
        'text-decoration:none;padding:10px 16px;border-radius:8px;font-size:14px;">Open in admin</a></p>'
    )
    text = "\n".join(
        ["New enquiry from the AiMantra website", ""]
        + [f"{label}: {value}" for label, value in details if label != "Type"]
        + ["", "Message:", enquiry["message"], "", admin_url]
    )
    return {
        "subject": subject_line(template.get("subject") or "New website enquiry from {{name}}", values),
        "html": branded_html("New website enquiry", body_html, site),
        "text": text,
    }


def build_message(rendered, to, reply_to=None):
    message = EmailMultiAlternatives(rendered["subject"], rendered["text"], to=[to], reply_to=[reply_to] if reply_to else None)
    message.attach_alternative(rendered["html"], "text/html")
    return message


def send_enquiry_mails(enquiry, templates, site):
    """
    Sends the admin notification and the visitor's auto-reply over one connection.
    Returns the mail fields to store on the enquiry; a failed send is recorded there and never raised.
    """
    values = {"id": enquiry.id, "type": enquiry.type, "name": enquiry.name, "email": enquiry.email,
              "company": enquiry.company, "phone": enquiry.phone, "message": enquiry.message}
    visitor = f"{enquiry.name} <{enquiry.email}>"
    messages = {}
    if settings.ADMIN_NOTIFY_EMAIL:
        messages["admin_mail_status"] = build_message(render_admin_notify(templates["adminNotify"], values, site), settings.ADMIN_NOTIFY_EMAIL, visitor)
    if templates["autoReply"]["enabled"]:
        messages["reply_mail_status"] = build_message(render_auto_reply(templates["autoReply"], values, site), visitor, settings.ADMIN_NOTIFY_EMAIL or None)

    result = {"admin_mail_status": "skipped", "reply_mail_status": "skipped"}
    errors = [] if settings.ADMIN_NOTIFY_EMAIL else ["admin: ADMIN_NOTIFY_EMAIL not set"]
    if not templates["autoReply"]["enabled"]:
        errors.append("reply: automatic reply is disabled")
    if messages and not mail_configured():
        reason = "email delivery is disabled" if not settings.MAIL_ENABLED else f"{settings.MAIL_TRANSPORT} mail is not configured"
        for field in messages:
            errors.append(f"{field.split('_')[0]}: skipped because {reason}")
    if messages and mail_configured():
        try:
            with get_connection() as connection:
                for field, message in messages.items():
                    try:
                        connection.send_messages([message])
                        result[field] = "sent"
                    except Exception as err:
                        result[field] = "failed"
                        errors.append(f"{field.split('_')[0]}: {err}")
        except Exception as err:  # could not connect or sign in
            for field in messages:
                if result[field] != "sent":
                    result[field] = "failed"
                    errors.append(f"{field.split('_')[0]}: {err}")
    for error in errors:
        log.warning("Mail: %s", error)
    result["mail_error"] = " | ".join(errors) or None
    return result
