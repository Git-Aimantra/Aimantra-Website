from datetime import date, timedelta
from types import SimpleNamespace
from unittest.mock import patch

from django.core.cache import cache
from django.http import HttpResponse
from django.test import SimpleTestCase, TestCase, override_settings

from accounts.models import Admin
from accounts.services.session_service import issue_session
from analytics.services import ga4_service


def report(rows=None, dimension_headers=None):
    return SimpleNamespace(rows=rows or [], dimension_headers=dimension_headers or [])


def header(name):
    return SimpleNamespace(name=name)


def metric_row(dimensions, metrics):
    return SimpleNamespace(
        dimension_values=[SimpleNamespace(value=value) for value in dimensions],
        metric_values=[SimpleNamespace(value=str(value)) for value in metrics],
    )


@override_settings(GA4_PROPERTY_ID="123")
class AnalyticsServiceTests(SimpleTestCase):
    def setUp(self):
        cache.clear()

    def test_reports_are_batched_and_daily_chart_covers_custom_range(self):
        start = date(2026, 1, 1)
        end = start + timedelta(days=199)
        batches = []

        class Client:
            def batch_run_reports(inner, request):
                batches.append(request)
                reports = []
                for item in request.requests:
                    dimensions = [d.name for d in item.dimensions]
                    ranges = [r.name for r in item.date_ranges]
                    if dimensions == ["date"]:
                        rows = []
                        for offset in reversed(range(200)):
                            day = start + timedelta(days=offset)
                            rows.append(metric_row([day.strftime("%Y%m%d")], [1, 1, 1]))
                        reports.append(report(rows[: item.limit], [header("date")]))
                    elif not dimensions and len(ranges) == 2:
                        reports.append(
                            report(
                                [
                                    metric_row(["current"], [10, 12, 20, 4, 30, 8, 0.2, 9]),
                                    metric_row(["previous"], [5, 6, 9, 2, 20, 3, 0.3, 4]),
                                ],
                                [header("dateRange")],
                            )
                        )
                    elif dimensions == ["eventName"]:
                        reports.append(
                            report(
                                [
                                    metric_row(["generate_lead", "current"], [3]),
                                    metric_row(["generate_lead", "previous"], [1]),
                                ],
                                [header("eventName"), header("dateRange")],
                            )
                        )
                    else:
                        reports.append(report())
                return SimpleNamespace(reports=reports)

        with patch.object(ga4_service, "ga4_configured", return_value=True), \
             patch.object(ga4_service, "_client", return_value=Client()):
            result = ga4_service.fetch_overview("custom", start.isoformat(), end.isoformat())

        self.assertIsNone(result["error"])
        self.assertEqual(len(batches), 2)
        self.assertEqual(sum(len(batch.requests) for batch in batches), 8)
        self.assertEqual(result["totals"]["totalUsers"], 10)
        self.assertEqual(result["previousTotals"]["totalUsers"], 5)
        self.assertEqual(result["events"]["generate_lead"], 3)
        self.assertEqual(result["previousEvents"]["generate_lead"], 1)
        self.assertEqual(len(result["daily"]), 200)
        self.assertEqual(result["daily"][0]["date"], start.isoformat())
        self.assertEqual(result["daily"][-1]["date"], end.isoformat())

    def test_cached_overview_skips_a_second_ga4_round_trip(self):
        calls = []

        class Client:
            def batch_run_reports(inner, request):
                calls.append(request)
                return SimpleNamespace(reports=[report() for _ in request.requests])

        with patch.object(ga4_service, "ga4_configured", return_value=True), \
             patch.object(ga4_service, "_client", return_value=Client()):
            first = ga4_service.fetch_overview("last_7_days", None, None)
            second = ga4_service.fetch_overview("last_7_days", None, None)
            fresh = ga4_service.fetch_overview("last_7_days", None, None, fresh=True)

        self.assertIsNone(first["error"])
        self.assertEqual(first["totals"], second["totals"])
        self.assertIsNone(fresh["error"])
        self.assertEqual(len(calls), 4)

    def test_report_failure_returns_analytics_error(self):
        class Client:
            def batch_run_reports(inner, request):
                raise RuntimeError("GA4 unavailable")

        with patch.object(ga4_service, "ga4_configured", return_value=True), \
             patch.object(ga4_service, "_client", return_value=Client()), \
             self.assertLogs(ga4_service.logger, level="ERROR"):
            result = ga4_service.fetch_overview("last_7_days", None, None)
        self.assertEqual(result["error"], "GA4 unavailable")
        self.assertEqual(result["daily"], [])


@override_settings(GA4_PROPERTY_ID="123")
class AnalyticsTests(TestCase):
    def setUp(self):
        cache.clear()
        admin = Admin.objects.create(email="admin@example.com", password_hash="unused")
        self.headers = {"HTTP_AUTHORIZATION": "Bearer " + issue_session(HttpResponse(), admin)}

    def test_unknown_preset_is_rejected_and_default_still_works(self):
        with patch.object(ga4_service, "ga4_configured", return_value=False):
            bad = self.client.get("/api/admin/analytics/overview", {"preset": "unknown"}, **self.headers)
            self.assertEqual(bad.status_code, 400)
            good = self.client.get("/api/admin/analytics/overview", **self.headers)
            self.assertEqual(good.status_code, 200)
            self.assertIn("leads", good.json())
