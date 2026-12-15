"""Career applications: the public apply form and the superadmin list and CV download."""
from rest_framework.response import Response

from accounts.permissions import AdminAPIView
from careers.models import JobApplication
from careers.serializers import ApplicationSerializer, ApplySerializer
from common.exceptions import ApiError
from common.serializers import StatusSerializer
from common.throttling import CareersThrottle
from common.utils import body
from common.views import ThrottledAPIView
from media_library.services.storage_service import download_private_file, put_file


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
        return Response(ApplicationSerializer(JobApplication.objects.order_by("-created_at")[:500], many=True).data)


class ApplicationDetail(AdminAPIView):
    def patch(self, request, id):
        serializer = StatusSerializer(data=body(request))
        serializer.is_valid(raise_exception=True)
        application = get_application(id)
        application.status = serializer.validated_data["status"]
        application.save()
        return Response(ApplicationSerializer(application).data)

    def delete(self, request, id):
        get_application(id).delete()
        return Response({"ok": True})


class ApplicationResume(AdminAPIView):
    def get(self, request, id):
        application = JobApplication.objects.filter(pk=id).first()
        if application is None or not application.resume_key:
            raise ApiError(404, "No CV on file.")
        return download_private_file(application.resume_key, application.resume_name)
