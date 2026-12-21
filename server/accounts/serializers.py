from rest_framework import serializers

from accounts.services.session_service import MIN_PASSWORD_LENGTH


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(
        max_length=200,
        error_messages={"required": "Enter your admin email.", "blank": "Enter your admin email.", "invalid": "Enter your admin email."},
    )
    password = serializers.CharField(
        max_length=200,
        trim_whitespace=False,
        error_messages={"required": "Enter your password.", "blank": "Enter your password."},
    )

    def validate_email(self, value):
        return value.lower()


class PasswordSerializer(serializers.Serializer):
    currentPassword = serializers.CharField(
        max_length=200,
        trim_whitespace=False,
        error_messages={"required": "Enter your current password.", "blank": "Enter your current password."},
    )
    newPassword = serializers.CharField(
        min_length=MIN_PASSWORD_LENGTH,
        max_length=200,
        trim_whitespace=False,
        error_messages={
            "required": f"Use at least {MIN_PASSWORD_LENGTH} characters.",
            "blank": f"Use at least {MIN_PASSWORD_LENGTH} characters.",
            "min_length": f"Use at least {MIN_PASSWORD_LENGTH} characters.",
            "max_length": "That password is too long.",
        },
    )
