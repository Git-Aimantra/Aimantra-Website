import copy
from types import SimpleNamespace
from unittest.mock import patch

from django.test import SimpleTestCase, override_settings

from enquiries.services.mail_service import mail_status, send_enquiry_mails
from site_settings.services.settings_service import DEFAULT_MAIL


@override_settings(ADMIN_NOTIFY_EMAIL="admin@example.com")
class MailStatusTests(SimpleTestCase):
    def setUp(self):
        self.enquiry = SimpleNamespace(
            id=1, type="contact", name="Alice", email="alice@example.com",
            company="", phone="", message="Hello",
        )
        self.templates = copy.deepcopy(DEFAULT_MAIL)

    @override_settings(MAIL_ENABLED=False, MAIL_TRANSPORT="ses")
    def test_disabled_mail_records_reason(self):
        with patch("enquiries.services.mail_service.get_connection") as connection:
            result = send_enquiry_mails(self.enquiry, self.templates, {})
        connection.assert_not_called()
        self.assertEqual(result["admin_mail_status"], "skipped")
        self.assertEqual(result["reply_mail_status"], "skipped")
        self.assertIn("admin: skipped because email delivery is disabled", result["mail_error"])
        self.assertIn("reply: skipped because email delivery is disabled", result["mail_error"])
        self.assertIn("MAIL_ENABLED", mail_status()["configurationHelp"])

    @override_settings(MAIL_ENABLED=True, MAIL_TRANSPORT="ses", MAIL_FROM_EMAIL="")
    def test_unconfigured_ses_and_disabled_auto_reply(self):
        self.templates["autoReply"]["enabled"] = False
        result = send_enquiry_mails(self.enquiry, self.templates, {})
        self.assertIn("admin: skipped because ses mail is not configured", result["mail_error"])
        self.assertIn("reply: automatic reply is disabled", result["mail_error"])
        self.assertIn("MAIL_FROM_EMAIL", mail_status()["configurationHelp"])

    @override_settings(MAIL_ENABLED=True, MAIL_TRANSPORT="smtp", GMAIL_USER="")
    def test_smtp_guidance(self):
        self.assertIn("GMAIL_APP_PASSWORD", mail_status()["configurationHelp"])

    @override_settings(MAIL_ENABLED=True, MAIL_TRANSPORT="console")
    def test_successful_delivery_has_no_error(self):
        with patch("enquiries.services.mail_service.get_connection"):
            result = send_enquiry_mails(self.enquiry, self.templates, {})
        self.assertEqual(result["admin_mail_status"], "sent")
        self.assertEqual(result["reply_mail_status"], "sent")
        self.assertIsNone(result["mail_error"])
