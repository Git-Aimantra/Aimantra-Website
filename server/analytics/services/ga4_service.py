"""
GA4 Data API client for the admin analytics dashboard.

Credentials stay on the server only:
  GA4_PROPERTY_ID          — numeric property id (not G-XXXXXXXX)
  GA4_SERVICE_ACCOUNT_JSON — full service-account JSON as a single-line string, or
  GA4_CREDENTIALS_FILE     — absolute/relative path to the JSON key file
"""
from __future__ import annotations

import json
import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)

# Custom event names we send from the public site (must match client/src/analytics/events.js).
CUSTOM_EVENT_KEYS = (
    "generate_lead",
    "whatsapp_click",
    "phone_click",
    "email_click",
    "cta_click",
    "nav_click",
    "contact_form_start",
    "job_application_submit",
    "project_view",
    "service_view",
    "contact_page_view",
    "career_page_view",
    "testimonial_interact",
)


def ga4_configured() -> bool:
    return bool(getattr(settings, "GA4_PROPERTY_ID", "") and _credentials_available())


def _credentials_available() -> bool:
    raw = (getattr(settings, "GA4_SERVICE_ACCOUNT_JSON", "") or "").strip()
    if raw:
        return True
    path = (getattr(settings, "GA4_CREDENTIALS_FILE", "") or "").strip()
    return bool(path and Path(path).is_file())


def _client():
    from google.analytics.data_v1beta import BetaAnalyticsDataClient
    from google.oauth2 import service_account

    raw = (settings.GA4_SERVICE_ACCOUNT_JSON or "").strip()
    if raw:
        info = json.loads(raw)
        creds = service_account.Credentials.from_service_account_info(
            info, scopes=["https://www.googleapis.com/auth/analytics.readonly"]
        )
        return BetaAnalyticsDataClient(credentials=creds)

    path = (settings.GA4_CREDENTIALS_FILE or "").strip()
    creds = service_account.Credentials.from_service_account_file(
        path, scopes=["https://www.googleapis.com/auth/analytics.readonly"]
    )
    return BetaAnalyticsDataClient(credentials=creds)


def _property() -> str:
    pid = str(settings.GA4_PROPERTY_ID).strip()
    if pid.startswith("properties/"):
        return pid
    return f"properties/{pid}"


def _parse_day(value: str | None, fallback: date) -> date:
    if not value:
        return fallback
    try:
        return date.fromisoformat(str(value)[:10])
    except ValueError:
        return fallback


def resolve_range(preset: str | None, start: str | None, end: str | None) -> tuple[date, date, date, date]:
    """
    Returns (start, end, prev_start, prev_end) inclusive dates in Asia/Kolkata calendar days.
    """
    today = datetime.now(settings.ANALYTICS_TZ).date() if getattr(settings, "ANALYTICS_TZ", None) else date.today()
    preset = (preset or "last_30_days").lower()

    if preset == "today":
        start_d = end_d = today
    elif preset == "last_7_days":
        end_d = today
        start_d = today - timedelta(days=6)
    elif preset == "last_90_days":
        end_d = today
        start_d = today - timedelta(days=89)
    elif preset == "custom":
        end_d = _parse_day(end, today)
        start_d = _parse_day(start, end_d - timedelta(days=29))
        if start_d > end_d:
            start_d, end_d = end_d, start_d
    else:  # last_30_days
        end_d = today
        start_d = today - timedelta(days=29)

    span = (end_d - start_d).days + 1
    prev_end = start_d - timedelta(days=1)
    prev_start = prev_end - timedelta(days=span - 1)
    return start_d, end_d, prev_start, prev_end


def _metric_map(rows, dim_index=0, met_index=0) -> list[dict[str, Any]]:
    out = []
    for row in rows or []:
        dims = [d.value for d in row.dimension_values]
        mets = [m.value for m in row.metric_values]
        out.append({"name": dims[dim_index] if dims else "", "value": _num(mets[met_index] if mets else 0)})
    return out


def _num(v) -> float | int:
    try:
        f = float(v)
        return int(f) if f == int(f) else round(f, 2)
    except (TypeError, ValueError):
        return 0


def _run_report(client, start: date, end: date, dimensions, metrics, dimension_filter=None, limit=25):
    from google.analytics.data_v1beta.types import (
        DateRange,
        Dimension,
        Filter,
        FilterExpression,
        Metric,
        RunReportRequest,
    )

    req = RunReportRequest(
        property=_property(),
        dimensions=[Dimension(name=d) for d in dimensions],
        metrics=[Metric(name=m) for m in metrics],
        date_ranges=[DateRange(start_date=start.isoformat(), end_date=end.isoformat())],
        limit=limit,
    )
    if dimension_filter is not None:
        req.dimension_filter = dimension_filter
    return client.run_report(req)


def _totals(client, start: date, end: date) -> dict[str, Any]:
    from google.analytics.data_v1beta.types import DateRange, Metric, RunReportRequest

    report = client.run_report(
        RunReportRequest(
            property=_property(),
            metrics=[
                Metric(name="totalUsers"),
                Metric(name="sessions"),
                Metric(name="screenPageViews"),
                Metric(name="newUsers"),
                Metric(name="averageSessionDuration"),
                Metric(name="engagedSessions"),
                Metric(name="bounceRate"),
                Metric(name="activeUsers"),
            ],
            date_ranges=[DateRange(start_date=start.isoformat(), end_date=end.isoformat())],
        )
    )
    vals = [m.value for m in (report.rows[0].metric_values if report.rows else [])]
    keys = [
        "totalUsers",
        "sessions",
        "pageViews",
        "newUsers",
        "avgSessionDuration",
        "engagedSessions",
        "bounceRate",
        "activeUsers",
    ]
    data = {k: _num(vals[i] if i < len(vals) else 0) for i, k in enumerate(keys)}
    returning = max(0, int(data["totalUsers"]) - int(data["newUsers"]))
    data["returningUsers"] = returning
    return data


def _event_counts(client, start: date, end: date) -> dict[str, int]:
    from google.analytics.data_v1beta.types import (
        Filter,
        FilterExpression,
        FilterExpressionList,
    )

    wanted = set(CUSTOM_EVENT_KEYS)
    expr = FilterExpression(
        or_group=FilterExpressionList(
            expressions=[
                FilterExpression(
                    filter=Filter(
                        field_name="eventName",
                        string_filter=Filter.StringFilter(
                            match_type=Filter.StringFilter.MatchType.EXACT,
                            value=name,
                        ),
                    )
                )
                for name in sorted(wanted)
            ]
        )
    )
    report = _run_report(
        client,
        start,
        end,
        dimensions=["eventName"],
        metrics=["eventCount"],
        dimension_filter=expr,
        limit=50,
    )
    out = {name: 0 for name in CUSTOM_EVENT_KEYS}
    for row in report.rows or []:
        name = row.dimension_values[0].value
        count = int(_num(row.metric_values[0].value))
        if name in out:
            out[name] = count
    return out


def fetch_overview(preset: str | None, start: str | None, end: str | None) -> dict[str, Any]:
    start_d, end_d, prev_start, prev_end = resolve_range(preset, start, end)
    base = {
        "configured": ga4_configured(),
        "range": {
            "start": start_d.isoformat(),
            "end": end_d.isoformat(),
            "previousStart": prev_start.isoformat(),
            "previousEnd": prev_end.isoformat(),
            "preset": preset or "last_30_days",
        },
    }
    if not ga4_configured():
        return {
            **base,
            "error": None,
            "message": (
                "GA4 Data API is not configured. Set GA4_PROPERTY_ID and "
                "GA4_SERVICE_ACCOUNT_JSON (or GA4_CREDENTIALS_FILE) on the API server."
            ),
            "totals": None,
            "previousTotals": None,
            "trafficSources": [],
            "countries": [],
            "cities": [],
            "devices": [],
            "topPages": [],
            "events": {k: 0 for k in CUSTOM_EVENT_KEYS},
            "previousEvents": {k: 0 for k in CUSTOM_EVENT_KEYS},
            "daily": [],
        }

    try:
        client = _client()
        days = (end_d - start_d).days + 1
        jobs = {
            "totals": lambda: _totals(client, start_d, end_d),
            "prev_totals": lambda: _totals(client, prev_start, prev_end),
            "events": lambda: _event_counts(client, start_d, end_d),
            "prev_events": lambda: _event_counts(client, prev_start, prev_end),
            "sources": lambda: _run_report(client, start_d, end_d, ["sessionDefaultChannelGroup"], ["sessions"], limit=12),
            "countries": lambda: _run_report(client, start_d, end_d, ["country"], ["totalUsers"], limit=12),
            "cities": lambda: _run_report(client, start_d, end_d, ["city"], ["totalUsers"], limit=12),
            "devices": lambda: _run_report(client, start_d, end_d, ["deviceCategory"], ["sessions"], limit=6),
            "pages": lambda: _run_report(client, start_d, end_d, ["pagePath"], ["screenPageViews", "averageSessionDuration"], limit=15),
            "daily": lambda: _run_report(client, start_d, end_d, ["date"], ["sessions", "totalUsers", "screenPageViews"], limit=days),
        }
        # GA4 limits concurrent requests per property.
        pool = ThreadPoolExecutor(max_workers=5)
        try:
            futures = {name: pool.submit(job) for name, job in jobs.items()}
            results = {name: future.result() for name, future in futures.items()}
        finally:
            pool.shutdown(wait=True, cancel_futures=True)

        totals = results["totals"]
        prev_totals = results["prev_totals"]
        events = results["events"]
        prev_events = results["prev_events"]
        sources = results["sources"]
        countries = results["countries"]
        cities = results["cities"]
        devices = results["devices"]
        pages = results["pages"]
        daily = results["daily"]

        top_pages = []
        for row in pages.rows or []:
            top_pages.append(
                {
                    "path": row.dimension_values[0].value,
                    "views": _num(row.metric_values[0].value),
                    "avgEngagement": _num(row.metric_values[1].value) if len(row.metric_values) > 1 else 0,
                }
            )

        daily_rows = []
        for row in daily.rows or []:
            raw = row.dimension_values[0].value  # YYYYMMDD
            iso = f"{raw[0:4]}-{raw[4:6]}-{raw[6:8]}" if len(raw) == 8 else raw
            daily_rows.append(
                {
                    "date": iso,
                    "sessions": _num(row.metric_values[0].value),
                    "users": _num(row.metric_values[1].value),
                    "pageViews": _num(row.metric_values[2].value),
                }
            )
        daily_rows.sort(key=lambda r: r["date"])

        return {
            **base,
            "error": None,
            "message": None,
            "totals": totals,
            "previousTotals": prev_totals,
            "trafficSources": _metric_map(sources.rows),
            "countries": _metric_map(countries.rows),
            "cities": _metric_map(cities.rows),
            "devices": _metric_map(devices.rows),
            "topPages": top_pages,
            "events": events,
            "previousEvents": prev_events,
            "daily": daily_rows,
        }
    except Exception as exc:  # noqa: BLE001 — surface a clean API error to the admin UI
        logger.exception("GA4 Data API failed")
        return {
            **base,
            "error": str(exc),
            "message": "Could not load Google Analytics data. Check the service account and property access.",
            "totals": None,
            "previousTotals": None,
            "trafficSources": [],
            "countries": [],
            "cities": [],
            "devices": [],
            "topPages": [],
            "events": {k: 0 for k in CUSTOM_EVENT_KEYS},
            "previousEvents": {k: 0 for k in CUSTOM_EVENT_KEYS},
            "daily": [],
        }
