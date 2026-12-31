"""Admin-only analytics endpoints backed by GA4 Data API + local lead counts."""
from django.conf import settings
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from analytics.services.ga4_service import fetch_overview, resolve_range
from analytics.services.leads import lead_stats


class AnalyticsOverview(AdminAPIView):
    """
    GET /api/admin/analytics/overview?preset=last_30_days
    GET /api/admin/analytics/overview?preset=custom&start=2025-01-01&end=2025-01-31
    """

    def get(self, request):
        preset = request.query_params.get("preset") or "last_30_days"
        start = request.query_params.get("start")
        end = request.query_params.get("end")
        if preset.lower() not in ("today", "last_7_days", "last_30_days", "last_90_days", "custom"):
            return Response({"detail": "Unknown analytics date range."}, status=400)
        start_d, end_d, prev_start, prev_end = resolve_range(preset, start, end)
        fresh = str(request.query_params.get("fresh") or "").lower() in ("1", "true", "yes")
        payload = fetch_overview(preset, start, end, fresh=fresh)
        leads = lead_stats(start_d, end_d, prev_start, prev_end)

        totals = payload.get("totals") or {}
        sessions = int(totals.get("sessions") or 0)
        conversion_rate = round((leads["totalLeads"] / sessions) * 100, 2) if sessions > 0 else None

        prev_sessions = int((payload.get("previousTotals") or {}).get("sessions") or 0)
        prev_conversion = (
            round((leads["previousTotalLeads"] / prev_sessions) * 100, 2) if prev_sessions > 0 else None
        )

        clarity_id = (settings.CLARITY_PROJECT_ID or "").strip()
        return Response(
            {
                **payload,
                "leads": leads,
                "conversionRate": conversion_rate,
                "previousConversionRate": prev_conversion,
                "clarity": {
                    "configured": bool(clarity_id),
                    "projectId": clarity_id or None,
                    "dashboardUrl": (
                        f"https://clarity.microsoft.com/projects/view/{clarity_id}/dashboard" if clarity_id else None
                    ),
                },
            }
        )
