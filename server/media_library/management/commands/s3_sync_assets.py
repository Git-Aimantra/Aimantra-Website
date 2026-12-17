"""
Uploads the website's images and videos (client/public) to the S3 bucket, so the site serves them from AWS.

    python manage.py s3_sync_assets                 # upload new / changed files to s3://<bucket>/site/...
    python manage.py s3_sync_assets --dry-run       # only list what would be uploaded
    python manage.py s3_sync_assets --patch-preview # also point the built AyurMuni preview at the uploaded copies

Safe to run again: a file is uploaded only when it is new or its content changed (an MD5 is stored on each object).
Files keep their path: client/public/work/a.webp  ->  site/work/a.webp  ->  <ASSET BASE>/work/a.webp.

Not uploaded (the browser or the app needs them on the site's own domain): favicons, app icons, fonts, the
manifest and every html / js / css file.
"""
import hashlib
import mimetypes
import re
from pathlib import Path

import boto3
from boto3.s3.transfer import TransferConfig
from botocore.exceptions import ClientError
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

MEDIA_EXT = {".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg", ".mp4", ".webm", ".mov"}
SKIP_NAME = re.compile(r"^(favicon[\w\-]*|apple-touch-icon[\w\-]*)\.", re.I)
SKIP_DIRS = {"fonts", "node_modules"}
MIME = {".webp": "image/webp", ".avif": "image/avif", ".mp4": "video/mp4", ".webm": "video/webm", ".svg": "image/svg+xml"}
CACHE = "public, max-age=604800"  # a week; file names are not hashed, so do not make it immutable


class Command(BaseCommand):
    help = "Upload client/public images and videos to the S3 bucket."

    def add_arguments(self, parser):
        parser.add_argument("--src", help="Folder to upload (default: ../client/public)")
        parser.add_argument("--prefix", default="site", help="Folder inside the bucket (default: site)")
        parser.add_argument("--dry-run", action="store_true", help="List the files, upload nothing")
        parser.add_argument("--patch-preview", action="store_true", help="Rewrite media paths in client/public/ayurmuni-preview to the S3 copies")

    def handle(self, *args, **opts):
        bucket, region = settings.AWS_STORAGE_BUCKET_NAME, settings.AWS_S3_REGION_NAME
        if not (settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY and bucket):
            raise CommandError("Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and AWS_STORAGE_BUCKET_NAME in server/.env")

        src = Path(opts["src"]) if opts["src"] else Path(settings.BASE_DIR).parent / "client" / "public"
        if not src.is_dir():
            raise CommandError(f"Folder not found: {src}")
        prefix = opts["prefix"].strip("/")
        base_url = f"https://{bucket}.s3.{region}.amazonaws.com/{prefix}"

        files = []
        for p in sorted(src.rglob("*")):
            if not p.is_file() or p.suffix.lower() not in MEDIA_EXT or SKIP_NAME.match(p.name):
                continue
            rel = p.relative_to(src)
            if any(part in SKIP_DIRS for part in rel.parts):
                continue
            files.append((p, rel.as_posix()))

        total = sum(p.stat().st_size for p, _ in files)
        self.stdout.write(f"{len(files)} files, {total / 1048576:.1f} MB under {src}")

        s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=region,
        )
        cfg = TransferConfig(multipart_threshold=8 * 1048576, max_concurrency=4)
        sent = skipped = 0
        for p, rel in files:
            key = f"{prefix}/{rel}"
            md5 = hashlib.md5(p.read_bytes()).hexdigest()
            size = p.stat().st_size
            try:
                head = s3.head_object(Bucket=bucket, Key=key)
                if head["ContentLength"] == size and head.get("Metadata", {}).get("md5") == md5:
                    skipped += 1
                    continue
            except ClientError as e:
                if e.response["Error"]["Code"] not in ("404", "NoSuchKey", "NotFound"):
                    raise CommandError(f"S3 error on {key}: {e}")
            if opts["dry_run"]:
                self.stdout.write(f"  would upload {rel} ({size / 1024:.0f} KB)")
                sent += 1
                continue
            ctype = MIME.get(p.suffix.lower()) or mimetypes.guess_type(p.name)[0] or "application/octet-stream"
            s3.upload_file(
                str(p),
                bucket,
                key,
                ExtraArgs={"ContentType": ctype, "CacheControl": CACHE, "ContentDisposition": "inline", "Metadata": {"md5": md5}},
                Config=cfg,
            )
            sent += 1
            self.stdout.write(f"  uploaded {rel} ({size / 1024:.0f} KB)")

        verb = "would upload" if opts["dry_run"] else "uploaded"
        self.stdout.write(self.style.SUCCESS(f"{verb} {sent}, already up to date {skipped}."))
        self.stdout.write(f"Asset base URL: {base_url}")
        self.stdout.write(f"Put this in client/.env (and Vercel): REACT_APP_ASSET_BASE_URL={base_url}")

        if opts["patch_preview"] and not opts["dry_run"]:
            self.patch_preview(src / "ayurmuni-preview", base_url)

    def patch_preview(self, folder, base_url):
        """The AyurMuni preview is a built app that asks for /ayurmuni-preview/images/... on our own domain. Point those at S3."""
        pat = re.compile(r"""(["'`(])/ayurmuni-preview/((?:images|videos|home)/|greenlogo\.png)""")
        changed = 0
        for p in folder.rglob("*"):
            if not p.is_file() or p.suffix.lower() not in {".js", ".css", ".html"}:
                continue
            text = p.read_text(encoding="utf-8")
            new = pat.sub(lambda m: f"{m.group(1)}{base_url}/ayurmuni-preview/{m.group(2)}", text)
            if new != text:
                p.write_text(new, encoding="utf-8")
                changed += 1
                self.stdout.write(f"  patched {p.relative_to(folder)}")
        self.stdout.write(self.style.SUCCESS(f"AyurMuni preview: {changed} file(s) now load media from S3."))
