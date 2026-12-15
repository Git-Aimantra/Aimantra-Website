"""Contact form (public) and the enquiries inbox (superadmin)."""
import hashlib
import logging
import re

from django.db.models import Q
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.throttling import BaseThrottle

from accounts.permissions import AdminAPIView
from common.exceptions import ApiError
from common.serializers import StatusSerializer
from common.throttling import ContactThrottle
from common.utils import body
from common.views import ThrottledAPIView
from content.services.content_service import get_site
from enquiries.models import Enquiry
from enquiries.serializers import ContactSerializer, EnquiryListQuerySerializer, EnquirySerializer
from enquiries.services.mail_service import send_enquiry_mails
from site_settings.services.settings_service import get_mail_templates

log = logging.getLogger("aimantra")
MIN_FILL_MS = 1500  # a human takes longer than this to fill the form


class Contact(ThrottledAPIView):
    throttle_classes = [ContactThrottle]

    def post(self, request):
        serializer = ContactSerializer(data=body(request))
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        elapsed = data.get("elapsed_ms")
        # A filled honeypot or an implausibly fast submit is a bot: pretend it worked.
        if data.get("website", "").strip() or (elapsed is not None and 0 < elapsed < MIN_FILL_MS):
            return Response({"ok": True}, status=201)
        # The form also writes "Phone: ..." into the message; use it when the phone field was left empty.
        phone_line = re.search(r"^Phone:\s*(.+)$", data["message"], re.M)
        phone = data["phone"] or (phone_line.group(1).strip() if phone_line and phone_line.group(1).strip() != "-" else "")
        ip = BaseThrottle().get_ident(request)
        enquiry = Enquiry.objects.create(
            type=data.get("type") or "contact",
            name=data["name"],
            email=data["email"],
            company=data["company"],
            phone=phone,
            message=data["message"],
            meta={
                "source": data.get("source") or None,
                "userAgent": request.headers.get("User-Agent", "")[:300],
                "referer": request.headers.get("Referer", "")[:300],
                "ipHash": hashlib.sha256(ip.encode()).hexdigest()[:16],
                "elapsedMs": elapsed or None,
            },
        )
        # Mail is best effort: a failure is stored on the enquiry, never shown as a failed submission.
        try:
            mail = send_enquiry_mails(enquiry, get_mail_templates(), get_site())
        except Exception as err:
            log.exception("Mail step failed")
            mail = {"admin_mail_status": "failed", "reply_mail_status": "failed", "mail_error": str(err)[:500]}
        Enquiry.objects.filter(pk=enquiry.pk).update(**mail)
        return Response({"ok": True, "id": enquiry.id}, status=201)


def get_enquiry(id):
    enquiry = Enquiry.objects.filter(pk=id).first()
    if enquiry is None:
        raise ApiError(404, "Enquiry not found.")
    return enquiry


class Enquiries(AdminAPIView):
    def get(self, request):
        query = EnquiryListQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        params = query.validated_data
        enquiries = Enquiry.objects.all()
        if params["status"] != "all":
            enquiries = enquiries.filter(status=params["status"])
        if params["q"]:
            q = params["q"]
            enquiries = enquiries.filter(
                Q(name__icontains=q) | Q(email__icontains=q) | Q(company__icontains=q) | Q(message__icontains=q)
            )
        page, size = params["page"], params["pageSize"]
        page_items = enquiries.order_by("-created_at")[(page - 1) * size : page * size]
        return Response({
            "items": EnquirySerializer(page_items, many=True).data,
            "total": enquiries.count(),
            "page": page,
            "pageSize": size,
        })


class EnquiryDetail(AdminAPIView):
    def get(self, request, id):
        return Response(EnquirySerializer(get_enquiry(id)).data)

    def patch(self, request, id):
        serializer = StatusSerializer(data=body(request))
        serializer.is_valid(raise_exception=True)
        enquiry = get_enquiry(id)
        enquiry.status = serializer.validated_data["status"]
        enquiry.read_at = timezone.now() if enquiry.status == "read" else None
        enquiry.save()
        return Response(EnquirySerializer(enquiry).data)

    def delete(self, request, id):
        get_enquiry(id).delete()
        return Response({"ok": True})
