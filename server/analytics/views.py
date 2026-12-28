"""Admin-only analytics endpoints backed by GA4 Data API + local lead counts."""
from datetime import datetime, time
from zoneinfo import ZoneInfo

from django.conf import settings
from django.utils import timezone
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from careers.models import JobApplication
from enquiries.models import Enquiry

from analytics.services.ga4_service import fetch_overview, ga4_configured, resolve_range

IST = ZoneInfo("Asia/Kolkata")


def _day_bounds(start_d, end_d):
    start = timezone.make_aware(datetime.combine(start_d, time.min), IST)
    end = timezone.make_aware(datetime.combine(end_d, time.max), IST)
    return start, end


def _lead_stats(start_d, end_d, prev_start, prev_end):
    cur_s, cur_e = _day_bounds(start_d, end_d)
    prev_s, prev_e = _day_bounds(prev_start, prev_end)
    enquiries = Enquiry.objects.filter(created_at__gte=cur_s, created_at__lte=cur_e).count()
    applications = JobApplication.objects.filter(created_at__gte=cur_s, created_at__lte=cur_e).count()
    prev_enquiries = Enquiry.objects.filter(created_at__gte=prev_s, created_at__lte=prev_e).count()
    prev_applications = JobApplication.objects.filter(created_at__gte=prev_s, created_at__lte=prev_e).count()
    return {
        "contactSubmissions": enquiries,
        "jobApplications": applications,
        "totalLeads": enquiries + applications,
        "previousContactSubmissions": prev_enquiries,
        "previousJobApplications": prev_applications,
        "previousTotalLeads": prev_enquiries + prev_applications,
    }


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
        payload = fetch_overview(preset, start, end)
        leads = _lead_stats(start_d, end_d, prev_start, prev_end)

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
                "status": {
                    "ga4Configured": ga4_configured(),
                    "gtmIdSet": bool(settings.PUBLIC_GTM_ID),
                    "gaMeasurementIdSet": bool(settings.PUBLIC_GA_MEASUREMENT_ID),
                },
            }
        )


class AnalyticsStatus(AdminAPIView):
    """Lightweight readiness check for the admin Analytics page."""

    def get(self, request):
        return Response(
            {
                "ga4Configured": ga4_configured(),
                "propertyIdSet": bool(settings.GA4_PROPERTY_ID),
                "credentialsSet": bool(settings.GA4_SERVICE_ACCOUNT_JSON or settings.GA4_CREDENTIALS_FILE),
                "public": {
                    "gaMeasurementId": bool(settings.PUBLIC_GA_MEASUREMENT_ID),
                    "gtmId": bool(settings.PUBLIC_GTM_ID),
                    "clarityProjectId": bool(settings.CLARITY_PROJECT_ID),
                },
            }
        )
