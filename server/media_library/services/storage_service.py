"""
File storage for uploads, chosen by STORAGE_DRIVER (USE_S3=true forces s3):
  local     files under UPLOAD_DIR, public ones served at /api/uploads/ (development; Vercel's disk is read-only)
  s3        AWS S3 (production): public files at the bucket/CloudFront address, private files (CVs) under private/ with signed links
  supabase  Supabase Storage (production)
"""
import logging
import re
import secrets
from datetime import datetime, timezone
from pathlib import PurePosixPath

import requests
from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.http import FileResponse, HttpResponseRedirect, JsonResponse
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


def s3_storage(visibility):
    """An S3 storage for public files (plain URLs) or private ones (kept under private/, signed 5-minute URLs)."""
    if not (settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY and settings.AWS_STORAGE_BUCKET_NAME):
        raise RuntimeError("AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY / AWS_STORAGE_BUCKET_NAME are not set")
    from storages.backends.s3 import S3Storage

    private = visibility == "private"
    options = {
        "access_key": settings.AWS_ACCESS_KEY_ID,
        "secret_key": settings.AWS_SECRET_ACCESS_KEY,
        "bucket_name": settings.AWS_STORAGE_BUCKET_NAME,
        "region_name": settings.AWS_S3_REGION_NAME,
        "signature_version": settings.AWS_S3_SIGNATURE_NAME,
        "default_acl": settings.AWS_DEFAULT_ACL,
        "file_overwrite": settings.AWS_S3_FILE_OVERWRITE,
        "object_parameters": {} if private else {"ContentDisposition": "inline", "CacheControl": "public, max-age=31536000"},
        "querystring_auth": private,
        "querystring_expire": 300,
        "location": "private" if private else "",
    }
    # Private files must use the real S3 host so the link carries a signature (a custom/CloudFront domain would not sign it).
    options["custom_domain"] = False if private else settings.AWS_S3_CUSTOM_DOMAIN
    options["endpoint_url"] = f"https://s3.{settings.AWS_S3_REGION_NAME}.amazonaws.com"
    return S3Storage(**options)


def put_file(file, visibility, folder):
    """Stores an uploaded file and returns (key, public url or None)."""
    key = make_key(folder, file.name)
    if settings.STORAGE_DRIVER == "s3":
        storage = s3_storage(visibility)
        key = storage.save(key, file)
        return key, (storage.url(key) if visibility == "public" else None)
    if settings.STORAGE_DRIVER == "supabase":
        bucket, key = supabase_location(visibility, key)
        supabase_request(
            "POST", f"object/{bucket}/{key}", data=file.read(),
            headers={"Content-Type": file.content_type or "application/octet-stream", "cache-control": "31536000"},
        )
        return key, (f"{settings.SUPABASE_URL}/storage/v1/object/public/{bucket}/{key}" if visibility == "public" else None)
    if settings.ON_VERCEL:
        raise RuntimeError("Vercel's disk is read-only: set USE_S3=true (or STORAGE_DRIVER=supabase)")
    key = local_storage(visibility).save(key, file)
    return key, (f"/api/uploads/{key}" if visibility == "public" else None)


def download_private_file(key, filename, as_json=False):
    """The response that gives the admin a private file (a CV): a short-lived signed link or the file itself."""
    def cloud_response(url):
        if as_json:
            return JsonResponse({"url": url})
        return HttpResponseRedirect(url)


    if settings.STORAGE_DRIVER == "s3":
        disposition = f'attachment; filename="{(filename or "cv").replace(chr(34), "")}"'
        return cloud_response(s3_storage("private").url(key, parameters={"ResponseContentDisposition": disposition}))
    if settings.STORAGE_DRIVER == "supabase":
        bucket, key = supabase_location("private", key)
        signed = supabase_request("POST", f"object/sign/{bucket}/{key}", json={"expiresIn": 300}).json()
        return cloud_response(f"{settings.SUPABASE_URL}/storage/v1{signed.get('signedURL') or signed.get('signedUrl')}")
    storage = local_storage("private")
    if not storage.exists(key):
        raise ApiError(404, "CV file is missing from storage.")
    return FileResponse(storage.open(key), as_attachment=True, filename=filename or "cv")


def delete_file(key, visibility):
    """Delete a stored file. Raise an API error if storage fails so the database record is kept."""
    if not key:
        return
    try:
        if settings.STORAGE_DRIVER == "s3":
            s3_storage(visibility).delete(key)
        elif settings.STORAGE_DRIVER == "supabase":
            bucket, object_key = supabase_location(visibility, key)
            if visibility == "private" and not settings.SUPABASE_PRIVATE_BUCKET and key.startswith("private/"):
                object_key = key
            supabase_request("DELETE", f"object/{bucket}", json={"prefixes": [object_key]})
        else:
            if settings.ON_VERCEL:
                raise RuntimeError("Vercel's disk is read-only.")
            local_storage(visibility).delete(key)
    except Exception as exc:
        logging.getLogger("aimantra").exception("Storage deletion failed")
        raise ApiError(502, "Couldn't delete the file from storage. The record was kept; please try again.") from exc
