"""Creates the superadmin from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD."""
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email

from accounts.models import Admin
from accounts.services.session_service import MIN_PASSWORD_LENGTH, hash_password


def superadmin_configured():
    return bool(settings.SUPERADMIN_EMAIL and settings.SUPERADMIN_PASSWORD)


def ensure_superadmin(reset_password=False):
    """Returns "created", "reset" (existing admin got the new password, others signed out) or "exists"."""
    email, password = settings.SUPERADMIN_EMAIL, settings.SUPERADMIN_PASSWORD
    try:
        validate_email(email)
    except ValidationError:
        raise ValueError("SUPERADMIN_EMAIL is not a valid email")
    if len(password) < MIN_PASSWORD_LENGTH:
        raise ValueError(f"SUPERADMIN_PASSWORD must be at least {MIN_PASSWORD_LENGTH} characters")
    admin = Admin.objects.filter(email=email).first()
    if admin is None:
        Admin.objects.create(email=email, password_hash=hash_password(password))
        return "created"
    if not reset_password:
        return "exists"
    admin.password_hash = hash_password(password)
    admin.token_version += 1
    admin.save()
    return "reset"
