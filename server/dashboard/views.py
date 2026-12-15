"""Superadmin dashboard counts."""
from datetime import timedelta

from django.conf import settings
from django.db.models import Count, Max, Q
from django.utils import timezone
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from careers.models import JobApplication
from content.models import ContentSection
from enquiries.models import Enquiry
from enquiries.serializers import EnquirySerializer
from enquiries.services.mail_service import mail_status


class Dashboard(AdminAPIView):
    def get(self, request):
        week_ago = timezone.now() - timedelta(days=7)
        sections = ContentSection.objects.aggregate(count=Count("key"), last=Max("updated_at"))
        return Response({
            "enquiries": {
                "total": Enquiry.objects.count(),
                "unread": Enquiry.objects.filter(status="unread").count(),
                "last7Days": Enquiry.objects.filter(created_at__gte=week_ago).count(),
                "mailFailed": Enquiry.objects.filter(Q(admin_mail_status="failed") | Q(reply_mail_status="failed")).count(),
            },
            "applications": {
                "total": JobApplication.objects.count(),
                "unread": JobApplication.objects.filter(status="unread").count(),
            },
            "recent": EnquirySerializer(Enquiry.objects.order_by("-created_at")[:6], many=True).data,
            "content": {"sections": sections["count"], "lastUpdated": sections["last"]},
            "mail": mail_status(),
            "storage": settings.STORAGE_DRIVER,
        })
