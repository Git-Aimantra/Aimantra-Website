"""
File storage for uploads, chosen by STORAGE_DRIVER:
  local     files under UPLOAD_DIR, public ones served at /api/uploads/ (development; Vercel's disk is read-only)
  supabase  Supabase Storage (production)
"""
import re
import secrets
from datetime import datetime, timezone
from pathlib import PurePosixPath

import requests
from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.http import FileResponse, HttpResponseRedirect
from django.utils.text import slugify

from common.exceptions import ApiError


def make_key(folder, filename):
    """A unique, URL-safe storage key such as media/2026/12/team-photo-3f9a1c0d2b7e.png."""
    name = PurePosixPath((filename or "file").replace("\\", "/"))
    extension = re.sub(r"[^.a-z0-9]", "", name.suffix.lower())[:8]
    return f"{folder}/{datetime.now(timezone.utc):%Y/%m}/{slugify(name.stem)[:40] or 'file'}-{secrets.token_hex(6)}{extension}"


def local_storage(visibility):
    return FileSystemStorage(location=settings.UPLOAD_DIR / visibility)


def supabase_request(method, path, **kwargs):
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
        raise RuntimeError("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set")
    headers = {"Authorization": f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}", "apikey": settings.SUPABASE_SERVICE_ROLE_KEY}
    response = requests.request(method, f"{settings.SUPABASE_URL}/storage/v1/{path}", headers=headers | kwargs.pop("headers", {}), timeout=30, **kwargs)
    if not response.ok:
        raise RuntimeError(f"Supabase storage error: {response.status_code} {response.text[:200]}")
    return response


def supabase_location(visibility, key):
    """(bucket, object key); private files share the public bucket under private/ unless a private bucket is set."""
    if visibility == "private" and not settings.SUPABASE_PRIVATE_BUCKET:
        return settings.SUPABASE_BUCKET, f"private/{key}"
    return (settings.SUPABASE_PRIVATE_BUCKET if visibility == "private" else settings.SUPABASE_BUCKET), key


def put_file(file, visibility, folder):
    """Stores an uploaded file and returns (key, public url or None)."""
    key = make_key(folder, file.name)
    if settings.STORAGE_DRIVER == "supabase":
        bucket, key = supabase_location(visibility, key)
        supabase_request(
            "POST", f"object/{bucket}/{key}", data=file.read(),
            headers={"Content-Type": file.content_type or "application/octet-stream", "cache-control": "31536000"},
        )
        return key, (f"{settings.SUPABASE_URL}/storage/v1/object/public/{bucket}/{key}" if visibility == "public" else None)
    if settings.ON_VERCEL:
        raise RuntimeError("Vercel's disk is read-only: set STORAGE_DRIVER=supabase")
    key = local_storage(visibility).save(key, file)
    return key, (f"/api/uploads/{key}" if visibility == "public" else None)


def download_private_file(key, filename):
    """The response that gives the admin a private file (a CV): a short-lived signed link or the file itself."""
    if settings.STORAGE_DRIVER == "supabase":
        bucket, key = supabase_location("private", key)
        signed = supabase_request("POST", f"object/sign/{bucket}/{key}", json={"expiresIn": 300}).json()
        return HttpResponseRedirect(f"{settings.SUPABASE_URL}/storage/v1{signed.get('signedURL') or signed.get('signedUrl')}")
    storage = local_storage("private")
    if not storage.exists(key):
        raise ApiError(404, "CV file is missing from storage.")
    return FileResponse(storage.open(key), as_attachment=True, filename=filename or "cv")
