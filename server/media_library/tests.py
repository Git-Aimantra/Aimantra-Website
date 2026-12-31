import io
import tempfile
import zipfile
from pathlib import Path
from unittest.mock import Mock, patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.http import HttpResponse
from django.test import TestCase, override_settings

from accounts.models import Admin
from accounts.services.session_service import issue_session
from careers.models import JobApplication
from careers.serializers import ApplySerializer
from content.models import ContentRevision, ContentSection
from media_library.models import Media
from media_library.serializers import UploadSerializer

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16


class MediaAndApplicationTests(TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.override = override_settings(STORAGE_DRIVER="local", UPLOAD_DIR=Path(self.temp.name), ON_VERCEL=False)
        self.override.enable()
        self.addCleanup(self.override.disable)
        admin = Admin.objects.create(email="admin@example.com", password_hash="unused")
        self.headers = {
            "HTTP_AUTHORIZATION": "Bearer " + issue_session(HttpResponse(), admin),
            "HTTP_X_REQUESTED_WITH": "aimantra-admin",
        }

    def media(self, name="photo"):
        key = f"media/{name}.png"
        path = Path(self.temp.name) / "public" / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(PNG)
        item = Media.objects.create(storage_key=key, url="/api/uploads/" + key, filename=name + ".png", mime="image/png", size=len(PNG))
        return item, path

    def test_media_pagination_search_and_default_response(self):
        for i in range(3):
            self.media(f"photo{i}")
        self.media("banner")
        self.assertEqual(len(self.client.get("/api/admin/media", **self.headers).json()), 4)
        result = self.client.get("/api/admin/media", {"q": "photo", "page": 2, "pageSize": 2}, **self.headers).json()
        self.assertEqual(result["total"], 3)
        self.assertEqual(len(result["items"]), 1)
        self.assertEqual(self.client.get("/api/admin/media", {"page": 0}, **self.headers).status_code, 400)

    def test_media_deletion_blocks_current_content_and_history(self):
        item, path = self.media()
        url = f"/api/admin/media/{item.id}"
        self.assertEqual(self.client.delete(url, HTTP_X_REQUESTED_WITH="aimantra-admin").status_code, 401)

        section = ContentSection.objects.create(key="hero", data={"image": item.url})
        self.assertEqual(self.client.delete(url, **self.headers).status_code, 409)
        section.data = {}
        section.save()
        revision = ContentRevision.objects.create(key="hero", data={"images": [item.url]})
        self.assertEqual(self.client.delete(url, **self.headers).status_code, 409)
        self.assertTrue(path.exists())

        revision.delete()
        self.assertEqual(self.client.delete(url, **self.headers).status_code, 200)
        self.assertFalse(path.exists())
        self.assertFalse(Media.objects.filter(pk=item.id).exists())

    def test_storage_failure_keeps_media_and_application(self):
        item, _ = self.media()
        application = JobApplication.objects.create(full_name="A", email="a@example.com", resume_key="resumes/a.pdf")
        with patch("media_library.services.storage_service.local_storage", side_effect=RuntimeError("offline")):
            with self.assertLogs("aimantra", level="ERROR"):
                self.assertEqual(self.client.delete(f"/api/admin/media/{item.id}", **self.headers).status_code, 502)
                self.assertEqual(self.client.delete(f"/api/admin/applications/{application.id}", **self.headers).status_code, 502)
        self.assertTrue(Media.objects.filter(pk=item.id).exists())
        self.assertTrue(JobApplication.objects.filter(pk=application.id).exists())

    def test_application_search_filters_and_deletion(self):
        path = Path(self.temp.name) / "private" / "resumes" / "a.pdf"
        path.parent.mkdir(parents=True)
        path.write_bytes(b"%PDF-test")
        first = JobApplication.objects.create(full_name="Alice", email="a@example.com", position="Engineer", resume_key="resumes/a.pdf", status="unread")
        JobApplication.objects.create(full_name="Bob", email="b@example.com", position="Engineer", status="read")

        default = self.client.get("/api/admin/applications", **self.headers).json()
        self.assertIsInstance(default, list)
        result = self.client.get("/api/admin/applications", {"q": "Engineer", "status": "unread", "page": 1, "pageSize": 1}, **self.headers).json()
        self.assertEqual(result["total"], 1)
        self.assertEqual(result["items"][0]["id"], first.id)

        response = self.client.delete(f"/api/admin/applications/{first.id}", **self.headers)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(path.exists())
        self.assertEqual(JobApplication.objects.count(), 1)

    @override_settings(STORAGE_DRIVER="s3")
    def test_s3_deletion_uses_matching_visibility(self):
        item, _ = self.media()
        storage = Mock()
        with patch("media_library.services.storage_service.s3_storage", return_value=storage) as factory:
            self.assertEqual(self.client.delete(f"/api/admin/media/{item.id}", **self.headers).status_code, 200)
        factory.assert_called_once_with("public")
        storage.delete.assert_called_once_with(item.storage_key)

    @override_settings(STORAGE_DRIVER="supabase", SUPABASE_BUCKET="files", SUPABASE_PRIVATE_BUCKET="")
    def test_supabase_deletion(self):
        application = JobApplication.objects.create(full_name="A", email="a@example.com", resume_key="private/resumes/a.pdf")
        with patch("media_library.services.storage_service.supabase_request") as request:
            self.assertEqual(self.client.delete(f"/api/admin/applications/{application.id}", **self.headers).status_code, 200)
        request.assert_called_once_with("DELETE", "object/files", json={"prefixes": ["private/resumes/a.pdf"]})

    def test_image_upload_checks_content_and_stores_full_file(self):
        bad = SimpleUploadedFile("bad.png", b"not an image", content_type="image/png")
        self.assertEqual(self.client.post("/api/admin/uploads", {"file": bad}, **self.headers).status_code, 400)
        self.assertEqual(Media.objects.count(), 0)

        good = SimpleUploadedFile("good.png", PNG, content_type="image/png")
        response = self.client.post("/api/admin/uploads", {"file": good}, **self.headers)
        self.assertEqual(response.status_code, 201)
        stored = Path(self.temp.name) / "public" / response.json()["key"]
        self.assertEqual(stored.read_bytes(), PNG)

        avif = b"\x00\x00\x00\x14ftypavif\x00\x00\x00\x00mif1"
        serializer = UploadSerializer(data={"file": SimpleUploadedFile("a.avif", avif, content_type="image/avif")})
        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_cv_content_validation(self):
        docx = io.BytesIO()
        with zipfile.ZipFile(docx, "w") as archive:
            archive.writestr("[Content_Types].xml", "<Types/>")
            archive.writestr("word/document.xml", "<document/>")
        field = ApplySerializer().fields["resume"]
        from rest_framework.exceptions import ValidationError

        valid = [
            ("cv.pdf", b"%PDF-1.7 test"),
            ("cv.doc", b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"test"),
            ("cv.docx", docx.getvalue()),
        ]
        serializer = ApplySerializer()
        for name, content in valid:
            file = field.run_validation(SimpleUploadedFile(name, content))
            checked = serializer.validate_resume(file)
            self.assertEqual(checked.tell(), 0)
        for name, content in [("cv.pdf", b"plain text"), ("cv.docx", b"PK\x03\x04broken"), ("cv.doc", b"%PDF-1.7")]:
            with self.subTest(name=name):
                file = field.run_validation(SimpleUploadedFile(name, content))
                with self.assertRaises(ValidationError):
                    serializer.validate_resume(file)
