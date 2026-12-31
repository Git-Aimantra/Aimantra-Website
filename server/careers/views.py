"""Career applications: the public apply form and the superadmin list and CV download."""
from django.db import transaction
from django.db.models import Q
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from careers.models import JobApplication
from careers.serializers import ApplicationSerializer, ApplySerializer
from common.exceptions import ApiError
from common.serializers import StatusSerializer
from common.throttling import CareersThrottle
from common.utils import body
from common.views import ThrottledAPIView
from enquiries.serializers import EnquiryListQuerySerializer
from media_library.services.storage_service import delete_file, download_private_file, put_file


class CareersApply(ThrottledAPIView):
    throttle_classes = [CareersThrottle]

    def post(self, request):
        serializer = ApplySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        if data.get("website", "").strip():  # honeypot filled: a bot, pretend it worked
            return Response({"ok": True}, status=201)
        resume = data["resume"]
        key, url = put_file(resume, "private", "resumes")
        application = JobApplication.objects.create(
            full_name=data["full_name"],
            email=data["email"],
            phone=data["phone"],
            position=data["position"],
            experience=data["experience"],
            portfolio_url=data["portfolio_url"],
            introduction=data["introduction"],
            consent=True,
            resume_key=key,
            resume_name=resume.name[:200],
            resume_url=url,
        )
        return Response({"ok": True, "id": application.id}, status=201)


def get_application(id):
    application = JobApplication.objects.filter(pk=id).first()
    if application is None:
        raise ApiError(404, "Application not found.")
    return application


class Applications(AdminAPIView):
    def get(self, request):
        params = request.query_params
        if not any(name in params for name in ("q", "status", "page", "pageSize")):
            return Response(ApplicationSerializer(JobApplication.objects.order_by("-created_at")[:500], many=True).data)
        query = EnquiryListQuerySerializer(data=params)
        query.is_valid(raise_exception=True)
        values = query.validated_data
        rows = JobApplication.objects.all()
        if values["status"] != "all":
            rows = rows.filter(status=values["status"])
        if values["q"]:
            q = values["q"]
            rows = rows.filter(
                Q(full_name__icontains=q) | Q(email__icontains=q) | Q(phone__icontains=q)
                | Q(position__icontains=q) | Q(introduction__icontains=q)
            )
        page, size = values["page"], values["pageSize"]
        items = rows.order_by("-created_at", "-id")[(page - 1) * size:page * size]
        return Response({
            "items": ApplicationSerializer(items, many=True).data,
            "total": rows.count(),
            "page": page,
            "pageSize": size,
        })


class ApplicationDetail(AdminAPIView):
    def patch(self, request, id):
        serializer = StatusSerializer(data=body(request))
        serializer.is_valid(raise_exception=True)
        application = get_application(id)
        application.status = serializer.validated_data["status"]
        application.save()
        return Response(ApplicationSerializer(application).data)

    def delete(self, request, id):
        with transaction.atomic():
            application = JobApplication.objects.select_for_update().filter(pk=id).first()
            if application is None:
                raise ApiError(404, "Application not found.")
            key = application.resume_key
            if key and not JobApplication.objects.exclude(pk=application.pk).filter(resume_key=key).exists():
                delete_file(key, "private")
            application.delete()
        return Response({"ok": True})


class ApplicationResume(AdminAPIView):
    def get(self, request, id):
        application = JobApplication.objects.filter(pk=id).first()
        if application is None or not application.resume_key:
            raise ApiError(404, "No CV on file.")
        as_json = request.query_params.get("delivery") == "json"
        return download_private_file(application.resume_key, application.resume_name, as_json=as_json)
