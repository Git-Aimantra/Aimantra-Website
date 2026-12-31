import threading
from datetime import date, timedelta
from types import SimpleNamespace
from unittest.mock import patch

from django.http import HttpResponse
from django.test import TestCase, override_settings

from accounts.models import Admin
from accounts.services.session_service import issue_session
from analytics.services import ga4_service


def report(rows=None):
    return SimpleNamespace(rows=rows or [])


@override_settings(GA4_PROPERTY_ID="123")
class AnalyticsTests(TestCase):
    def setUp(self):
        admin = Admin.objects.create(email="admin@example.com", password_hash="unused")
        self.headers = {"HTTP_AUTHORIZATION": "Bearer " + issue_session(HttpResponse(), admin)}

    def test_reports_run_in_parallel_and_daily_chart_covers_custom_range(self):
        start = date(2026, 1, 1)
        end = start + timedelta(days=199)
        barrier = threading.Barrier(5, timeout=5)
        lock = threading.Lock()
        calls = []

        class Client:
            def run_report(inner, request):
                with lock:
                    calls.append(request)
                    index = len(calls)
                if index <= 5:
                    barrier.wait()
                dimensions = [d.name for d in request.dimensions]
                if dimensions == ["date"]:
                    rows = []
                    for offset in reversed(range(200)):
                        day = start + timedelta(days=offset)
                        rows.append(SimpleNamespace(
                            dimension_values=[SimpleNamespace(value=day.strftime("%Y%m%d"))],
                            metric_values=[SimpleNamespace(value="1")] * 3,
                        ))
                    return report(rows[:request.limit])
                return report()

        with patch.object(ga4_service, "ga4_configured", return_value=True), \
             patch.object(ga4_service, "_client", return_value=Client()):
            result = ga4_service.fetch_overview("custom", start.isoformat(), end.isoformat())

        self.assertIsNone(result["error"])
        self.assertEqual(len(calls), 10)
        self.assertEqual(len(result["daily"]), 200)
        self.assertEqual(result["daily"][0]["date"], start.isoformat())
        self.assertEqual(result["daily"][-1]["date"], end.isoformat())

    def test_report_failure_returns_analytics_error(self):
        class Client:
            def run_report(inner, request):
                raise RuntimeError("GA4 unavailable")

        with patch.object(ga4_service, "ga4_configured", return_value=True), \
             patch.object(ga4_service, "_client", return_value=Client()), \
             self.assertLogs(ga4_service.logger, level="ERROR"):
            result = ga4_service.fetch_overview("last_7_days", None, None)
        self.assertEqual(result["error"], "GA4 unavailable")
        self.assertEqual(result["daily"], [])

    def test_unknown_preset_is_rejected_and_default_still_works(self):
        with patch.object(ga4_service, "ga4_configured", return_value=False):
            bad = self.client.get("/api/admin/analytics/overview", {"preset": "unknown"}, **self.headers)
            self.assertEqual(bad.status_code, 400)
            good = self.client.get("/api/admin/analytics/overview", **self.headers)
            self.assertEqual(good.status_code, 200)
            self.assertIn("leads", good.json())
