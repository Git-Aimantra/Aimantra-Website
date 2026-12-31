"""CRM lead counts for the admin analytics dashboard. Always read from PostgreSQL."""
from datetime import datetime, time

from django.conf import settings
from django.utils import timezone

from careers.models import JobApplication
from enquiries.models import Enquiry


def _day_bounds(start_d, end_d):
    tz = settings.ANALYTICS_TZ
    start = timezone.make_aware(datetime.combine(start_d, time.min), tz)
    end = timezone.make_aware(datetime.combine(end_d, time.max), tz)
    return start, end


def lead_stats(start_d, end_d, prev_start, prev_end):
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
