from django.test import SimpleTestCase, override_settings

from analytics.services.credentials import credentials_available, ga4_configured, service_account_info

PEM = "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n"


class CredentialLoadingTests(SimpleTestCase):
    @override_settings(
        GA4_PROPERTY_ID="570912896",
        GA4_CLIENT_EMAIL="analytics@example.iam.gserviceaccount.com",
        GA4_PRIVATE_KEY=PEM.replace("\n", "\\n"),
        ON_VERCEL=True,
    )
    def test_env_credentials_are_loaded(self):
        info = service_account_info()
        self.assertEqual(info["client_email"], "analytics@example.iam.gserviceaccount.com")
        self.assertIn("BEGIN PRIVATE KEY", info["private_key"])
        self.assertTrue(credentials_available())
        self.assertTrue(ga4_configured())

    @override_settings(
        GA4_PROPERTY_ID="570912896",
        GA4_CLIENT_EMAIL="analytics@example.iam.gserviceaccount.com",
        GA4_PRIVATE_KEY=PEM,
        ON_VERCEL=False,
        PUBLIC_SITE_URL="http://localhost:3000",
    )
    def test_ga4_stays_off_outside_production(self):
        self.assertTrue(credentials_available())
        self.assertFalse(ga4_configured())

    @override_settings(
        GA4_PROPERTY_ID="570912896",
        GA4_CLIENT_EMAIL="analytics@example.iam.gserviceaccount.com",
        GA4_PRIVATE_KEY=PEM,
        ON_VERCEL=False,
        PUBLIC_SITE_URL="https://aimantra.co",
    )
    def test_ga4_runs_on_the_production_api_host(self):
        self.assertTrue(ga4_configured())

    @override_settings(
        GA4_PROPERTY_ID="570912896",
        GA4_CLIENT_EMAIL="",
        GA4_PRIVATE_KEY="",
        ON_VERCEL=True,
    )
    def test_missing_credentials_are_not_configured(self):
        self.assertIsNone(service_account_info())
        self.assertFalse(credentials_available())
        self.assertFalse(ga4_configured())
