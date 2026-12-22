"""Superadmin sign-in, sign-out, session check and password change."""
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Admin
from accounts.permissions import AdminAPIView
from accounts.serializers import LoginSerializer, PasswordSerializer
from accounts.services.session_service import DUMMY_HASH, clear_session, hash_password, issue_session, verify_password
from common.exceptions import ApiError
from common.throttling import LoginThrottle
from common.utils import body


class Login(AdminAPIView):
    authentication_classes = []

    def post(self, request):
        throttle = LoginThrottle()
        if not throttle.allow_request(request, self):
            raise ApiError(429, throttle.message)
        serializer = LoginSerializer(data=body(request))
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        admin = Admin.objects.filter(email=data["email"]).first()
        password_ok = verify_password(data["password"], admin.password_hash if admin else DUMMY_HASH)
        if not (admin and password_ok):
            throttle.record_failure()
            raise ApiError(401, "Invalid email or password.")
        Admin.objects.filter(pk=admin.pk).update(last_login_at=timezone.now())
        response = Response({"email": admin.email})
        response.data["token"] = issue_session(response, admin, request)
        return response


class Logout(AdminAPIView):
    authentication_classes = []

    def post(self, request):
        response = Response({"ok": True})
        clear_session(response, request)
        return response


class Me(AdminAPIView):
    def get(self, request):
        return Response({"email": request.user.email, "lastLoginAt": request.user.last_login_at})


class Password(AdminAPIView):
    def post(self, request):
        serializer = PasswordSerializer(data=body(request))
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        admin = request.user
        if not verify_password(data["currentPassword"], admin.password_hash):
            raise ValidationError({"currentPassword": ["Current password is not correct."]})
        admin.password_hash = hash_password(data["newPassword"])
        admin.token_version += 1  # signs out every other session
        admin.save()
        response = Response({"ok": True})
        response.data["token"] = issue_session(response, admin, request)
        return response
