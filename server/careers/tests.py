import tempfile
from pathlib import Path
from unittest.mock import Mock, patch

from django.http import HttpResponse
from django.test import TestCase, override_settings

from accounts.models import Admin
from accounts.services.session_service import issue_session
from careers.models import JobApplication


class ResumeDownloadTests(TestCase):
    def setUp(self):
        self.admin = Admin.objects.create(email="admin@example.com", password_hash="unused")
        token = issue_session(HttpResponse(), self.admin)
        self.headers = {"HTTP_AUTHORIZATION": "Bearer " + token}
        self.application = JobApplication.objects.create(
            full_name="Test Applicant",
            email="applicant@example.com",
            resume_key="resumes/test.pdf",
            resume_name="test.pdf",
        )
        self.url = f"/api/admin/applications/{self.application.id}/resume"

    def test_download_requires_admin(self):
        with patch("careers.views.download_private_file") as download:
            response = self.client.get(self.url + "?delivery=json")
            self.assertEqual(response.status_code, 401)
            download.assert_not_called()

    @override_settings(STORAGE_DRIVER="local")
    def test_local_file_is_returned_directly(self):
        with tempfile.TemporaryDirectory() as directory, override_settings(UPLOAD_DIR=Path(directory)):
            path = Path(directory) / "private" / "resumes" / "test.pdf"
            path.parent.mkdir(parents=True)
            path.write_bytes(b"%PDF-test")
            response = self.client.get(self.url + "?delivery=json", **self.headers)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(b"".join(response.streaming_content), b"%PDF-test")
            self.assertIn("attachment", response["Content-Disposition"])
            # Release the file while keeping the PostgreSQL test connection open.
            for close in response._resource_closers:
                close()
            response._resource_closers.clear()

            path.unlink()
            missing = self.client.get(self.url + "?delivery=json", **self.headers)
            self.assertEqual(missing.status_code, 404)

    @override_settings(STORAGE_DRIVER="s3")
    def test_s3_supports_json_and_original_redirect(self):
        storage = Mock()
        storage.url.return_value = "https://storage.example.com/signed-cv"
        with patch("media_library.services.storage_service.s3_storage", return_value=storage):
            response = self.client.get(self.url + "?delivery=json", **self.headers)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {"url": "https://storage.example.com/signed-cv"})
            self.assertIn("no-store", response["Cache-Control"])

            original = self.client.get(self.url, **self.headers)
            self.assertEqual(original.status_code, 302)
            self.assertEqual(original["Location"], "https://storage.example.com/signed-cv")

    @override_settings(
        STORAGE_DRIVER="supabase",
        SUPABASE_URL="https://supabase.example.com",
        SUPABASE_BUCKET="files",
        SUPABASE_PRIVATE_BUCKET="private",
    )
    def test_supabase_supports_json_and_original_redirect(self):
        signed = Mock()
        signed.json.return_value = {"signedURL": "/object/sign/private/test.pdf?token=test"}
        with patch("media_library.services.storage_service.supabase_request", return_value=signed):
            expected = "https://supabase.example.com/storage/v1/object/sign/private/test.pdf?token=test"
            response = self.client.get(self.url + "?delivery=json", **self.headers)
            self.assertEqual(response.json(), {"url": expected})
            original = self.client.get(self.url, **self.headers)
            self.assertEqual(original.status_code, 302)
            self.assertEqual(original["Location"], expected)

    def test_application_without_cv_returns_not_found(self):
        self.application.resume_key = None
        self.application.save()
        response = self.client.get(self.url + "?delivery=json", **self.headers)
        self.assertEqual(response.status_code, 404)
