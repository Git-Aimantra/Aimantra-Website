"""
GA4 Data API client for the admin analytics dashboard.

Credentials stay on the server only. See analytics.services.credentials.
"""
from __future__ import annotations

import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from typing import Any

from django.conf import settings
from django.core.cache import cache

from analytics.services.credentials import SCOPES, ga4_configured, service_account_info

logger = logging.getLogger(__name__)

CACHE_TTL_SECONDS = 90
BATCH_SIZE = 5
_CLIENT = None
_CLIENT_KEY = None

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


def _client():
    """Reuse one GA4 client so each dashboard load does not redo auth."""
    global _CLIENT, _CLIENT_KEY
    from google.analytics.data_v1beta import BetaAnalyticsDataClient
    from google.oauth2 import service_account

    info = service_account_info()
    if not info:
        raise RuntimeError("Google Analytics credentials are not configured.")
    key = (info["client_email"], info["private_key"], _property())
    if _CLIENT is not None and _CLIENT_KEY == key:
        return _CLIENT
    creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    _CLIENT = BetaAnalyticsDataClient(credentials=creds)
    _CLIENT_KEY = key
    return _CLIENT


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


def _date_ranges(start: date, end: date, prev_start: date | None = None, prev_end: date | None = None):
    from google.analytics.data_v1beta.types import DateRange

    ranges = [DateRange(start_date=start.isoformat(), end_date=end.isoformat(), name="current")]
    if prev_start and prev_end:
        ranges.append(DateRange(start_date=prev_start.isoformat(), end_date=prev_end.isoformat(), name="previous"))
    return ranges


def _report_request(start: date, end: date, dimensions, metrics, dimension_filter=None, limit=25, prev_start=None, prev_end=None):
    from google.analytics.data_v1beta.types import Dimension, Metric, RunReportRequest

    req = RunReportRequest(
        dimensions=[Dimension(name=d) for d in dimensions],
        metrics=[Metric(name=m) for m in metrics],
        date_ranges=_date_ranges(start, end, prev_start, prev_end),
        limit=limit,
    )
    if dimension_filter is not None:
        req.dimension_filter = dimension_filter
    return req


def _header_index(report, name: str, fallback: int | None = None) -> int | None:
    headers = [getattr(header, "name", "") for header in (getattr(report, "dimension_headers", None) or [])]
    if name in headers:
        return headers.index(name)
    return fallback


def _range_bucket(report, row) -> str:
    index = _header_index(report, "dateRange")
    if index is None or index >= len(row.dimension_values):
        return "current"
    label = row.dimension_values[index].value
    if label in ("previous", "date_range_1"):
        return "previous"
    return "current"


TOTAL_METRICS = (
    "totalUsers",
    "sessions",
    "screenPageViews",
    "newUsers",
    "averageSessionDuration",
    "engagedSessions",
    "bounceRate",
    "activeUsers",
)
TOTAL_KEYS = (
    "totalUsers",
    "sessions",
    "pageViews",
    "newUsers",
    "avgSessionDuration",
    "engagedSessions",
    "bounceRate",
    "activeUsers",
)


def _empty_totals() -> dict[str, Any]:
    data = {key: 0 for key in TOTAL_KEYS}
    data["returningUsers"] = 0
    return data


def _totals_from_row(row) -> dict[str, Any]:
    vals = [m.value for m in (row.metric_values if row else [])]
    data = {key: _num(vals[i] if i < len(vals) else 0) for i, key in enumerate(TOTAL_KEYS)}
    data["returningUsers"] = max(0, int(data["totalUsers"]) - int(data["newUsers"]))
    return data


def _parse_totals(report) -> tuple[dict[str, Any], dict[str, Any]]:
    current = _empty_totals()
    previous = _empty_totals()
    for row in report.rows or []:
        parsed = _totals_from_row(row)
        if _range_bucket(report, row) == "previous":
            previous = parsed
        else:
            current = parsed
    if not (report.rows or []) and getattr(report, "rows", None) is None:
        return current, previous
    return current, previous


def _event_filter():
    from google.analytics.data_v1beta.types import Filter, FilterExpression, FilterExpressionList

    return FilterExpression(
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
                for name in sorted(CUSTOM_EVENT_KEYS)
            ]
        )
    )


def _parse_events(report) -> tuple[dict[str, int], dict[str, int]]:
    current = {name: 0 for name in CUSTOM_EVENT_KEYS}
    previous = {name: 0 for name in CUSTOM_EVENT_KEYS}
    event_index = _header_index(report, "eventName", 0) or 0
    for row in report.rows or []:
        name = row.dimension_values[event_index].value
        count = int(_num(row.metric_values[0].value))
        bucket = previous if _range_bucket(report, row) == "previous" else current
        if name in bucket:
            bucket[name] = count
    return current, previous


def _batch_reports(client, requests):
    from google.analytics.data_v1beta.types import BatchRunReportsRequest

    chunks = [requests[i : i + BATCH_SIZE] for i in range(0, len(requests), BATCH_SIZE)]

    def run_chunk(chunk):
        response = client.batch_run_reports(
            BatchRunReportsRequest(property=_property(), requests=chunk)
        )
        return list(response.reports or [])

    if len(chunks) == 1:
        return run_chunk(chunks[0])

    reports = []
    with ThreadPoolExecutor(max_workers=len(chunks)) as pool:
        for chunk_reports in pool.map(run_chunk, chunks):
            reports.extend(chunk_reports)
    return reports


def _cache_key(preset: str | None, start: str | None, end: str | None) -> str:
    today = datetime.now(settings.ANALYTICS_TZ).date() if getattr(settings, "ANALYTICS_TZ", None) else date.today()
    return "ga4-overview:{}:{}:{}:{}:{}:{}".format(
        "1" if ga4_configured() else "0",
        str(getattr(settings, "GA4_PROPERTY_ID", "")),
        preset or "last_30_days",
        start or "",
        end or "",
        today.isoformat(),
    )


def fetch_overview(preset: str | None, start: str | None, end: str | None, fresh: bool = False) -> dict[str, Any]:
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
    empty = {
        **base,
        "error": None,
        "message": (
            "Google Analytics is available in production only. Set GA4_PROPERTY_ID, GA4_CLIENT_EMAIL and GA4_PRIVATE_KEY on the production API."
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
    if not ga4_configured():
        return empty

    cache_key = _cache_key(preset, start, end)
    if not fresh:
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

    try:
        client = _client()
        days = (end_d - start_d).days + 1
        requests = [
            _report_request(start_d, end_d, [], list(TOTAL_METRICS), prev_start=prev_start, prev_end=prev_end),
            _report_request(
                start_d,
                end_d,
                ["eventName"],
                ["eventCount"],
                dimension_filter=_event_filter(),
                limit=50,
                prev_start=prev_start,
                prev_end=prev_end,
            ),
            _report_request(start_d, end_d, ["sessionDefaultChannelGroup"], ["sessions"], limit=12),
            _report_request(start_d, end_d, ["country"], ["totalUsers"], limit=12),
            _report_request(start_d, end_d, ["city"], ["totalUsers"], limit=12),
            _report_request(start_d, end_d, ["deviceCategory"], ["sessions"], limit=6),
            _report_request(start_d, end_d, ["pagePath"], ["screenPageViews", "averageSessionDuration"], limit=15),
            _report_request(start_d, end_d, ["date"], ["sessions", "totalUsers", "screenPageViews"], limit=days),
        ]
        reports = _batch_reports(client, requests)
        if len(reports) != len(requests):
            raise RuntimeError("Google Analytics returned an incomplete batch.")

        totals, prev_totals = _parse_totals(reports[0])
        events, prev_events = _parse_events(reports[1])
        sources, countries, cities, devices, pages, daily = reports[2:]

        top_pages = []
        page_index = _header_index(pages, "pagePath", 0) or 0
        for row in pages.rows or []:
            top_pages.append(
                {
                    "path": row.dimension_values[page_index].value,
                    "views": _num(row.metric_values[0].value),
                    "avgEngagement": _num(row.metric_values[1].value) if len(row.metric_values) > 1 else 0,
                }
            )

        daily_rows = []
        date_index = _header_index(daily, "date", 0) or 0
        for row in daily.rows or []:
            raw = row.dimension_values[date_index].value  # YYYYMMDD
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

        payload = {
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
        cache.set(cache_key, payload, CACHE_TTL_SECONDS)
        return payload
    except Exception as exc:  # noqa: BLE001 — surface a clean API error to the admin UI
        logger.exception("GA4 Data API failed")
        return {
            **empty,
            "error": str(exc),
            "message": "Could not load Google Analytics data. Check the service account and property access.",
        }
