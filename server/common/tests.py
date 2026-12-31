import copy
import json
import tempfile
from pathlib import Path

from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.http import HttpResponse
from django.test import Client, TestCase, override_settings

from accounts.models import Admin
from accounts.services.session_service import hash_password, issue_session
from careers.models import JobApplication
from content.models import ContentSection
from content.services.content_service import DEFAULTS, with_defaults
from enquiries.models import Enquiry
from media_library.models import Media
from site_settings.models import Setting

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 16
PDF = b"%PDF-1.7\nPhase 3 test CV"
PASSWORD = "initial-test-password"


@override_settings(MAIL_ENABLED=False, ADMIN_NOTIFY_EMAIL="notify@example.com", GA4_PROPERTY_ID="")
class AdminIntegrationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = Admin.objects.create(email="admin@example.com", password_hash=hash_password(PASSWORD))

    def setUp(self):
        cache.clear()
        self.addCleanup(cache.clear)
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        override = override_settings(STORAGE_DRIVER="local", UPLOAD_DIR=Path(self.temp.name), ON_VERCEL=False)
        override.enable()
        self.addCleanup(override.disable)
        self.token = issue_session(HttpResponse(), self.admin)

    def call(self, method, path, data=None, token=None, client=None):
        client = client or self.client
        headers = {"HTTP_X_REQUESTED_WITH": "aimantra-admin"}
        token = self.token if token is None else token
        if token:
            headers["HTTP_AUTHORIZATION"] = "Bearer " + token
        kwargs = dict(headers)
        if data is not None:
            kwargs.update(data=json.dumps(data), content_type="application/json")
        return getattr(client, method)("/api" + path, **kwargs)

    def test_all_admin_modules_require_authentication(self):
        routes = [
            ("get", "/admin/auth/me"),
            ("get", "/admin/dashboard"),
            ("get", "/admin/analytics/overview"),
            ("get", "/admin/content"),
            ("get", "/admin/content/hero"),
            ("put", "/admin/content/hero"),
            ("get", "/admin/content/hero/revisions"),
            ("get", "/admin/media"),
            ("post", "/admin/uploads"),
            ("delete", "/admin/media/1"),
            ("get", "/admin/applications"),
            ("patch", "/admin/applications/1"),
            ("delete", "/admin/applications/1"),
            ("get", "/admin/applications/1/resume"),
            ("get", "/admin/enquiries"),
            ("get", "/admin/enquiries/1"),
            ("patch", "/admin/enquiries/1"),
            ("delete", "/admin/enquiries/1"),
            ("get", "/admin/settings/mail"),
            ("put", "/admin/settings/mail"),
            ("post", "/admin/settings/mail/preview"),
            ("post", "/admin/auth/password"),
        ]
        for method, path in routes:
            with self.subTest(method=method, path=path):
                self.assertEqual(self.call(method, path, token="").status_code, 401)
                self.assertEqual(self.call(method, path, token="invalid").status_code, 401)

    def test_login_cookie_logout_and_csrf_header(self):
        bad = self.call("post", "/admin/auth/login", {"email": "admin@example.com", "password": "wrong"}, token="")
        self.assertEqual(bad.status_code, 401)
        good = self.call("post", "/admin/auth/login", {"email": "ADMIN@example.com", "password": PASSWORD}, token="")
        self.assertEqual(good.status_code, 200)
        self.assertEqual(self.call("get", "/admin/auth/me", token="").json()["email"], "admin@example.com")

        missing_header = self.client.put(
            "/api/admin/content/notFound",
            data=json.dumps({"data": DEFAULTS["notFound"]}),
            content_type="application/json",
        )
        self.assertEqual(missing_header.status_code, 403)
        self.assertEqual(self.call("post", "/admin/auth/logout", token="").status_code, 200)
        self.assertEqual(self.call("get", "/admin/auth/me", token="").status_code, 401)

    def test_login_rate_limit(self):
        for _ in range(10):
            response = self.call("post", "/admin/auth/login", {"email": "admin@example.com", "password": "wrong"}, token="")
            self.assertEqual(response.status_code, 401)
        response = self.call("post", "/admin/auth/login", {"email": "admin@example.com", "password": PASSWORD}, token="")
        self.assertEqual(response.status_code, 429)

    def test_password_change_invalidates_previous_sessions(self):
        path = "/admin/auth/password"
        self.assertEqual(self.call("post", path, {"currentPassword": "wrong", "newPassword": "another-test-password"}).status_code, 400)
        self.assertEqual(self.call("post", path, {"currentPassword": PASSWORD, "newPassword": "short"}).status_code, 400)
        self.assertEqual(self.call("get", "/admin/auth/me").status_code, 200)

        changed = self.call("post", path, {"currentPassword": PASSWORD, "newPassword": "another-test-password"})
        self.assertEqual(changed.status_code, 200)
        other = Client()
        self.assertEqual(self.call("get", "/admin/auth/me", client=other).status_code, 401)
        self.assertEqual(self.call("get", "/admin/auth/me", token=changed.json()["token"], client=other).status_code, 200)
        self.assertEqual(
            self.call("post", "/admin/auth/login", {"email": "admin@example.com", "password": PASSWORD}, token="", client=Client()).status_code,
            401,
        )
        self.assertEqual(
            self.call("post", "/admin/auth/login", {"email": "admin@example.com", "password": "another-test-password"}, token="", client=Client()).status_code,
            200,
        )

    def test_contact_submission_and_enquiry_lifecycle(self):
        self.assertEqual(self.call("get", "/admin/enquiries").json()["items"], [])
        self.assertEqual(self.call("post", "/contact", {"name": "A"}, token="").status_code, 400)
        ids = []
        for i in range(3):
            response = self.call("post", "/contact", {
                "name": f"Visitor {i}",
                "email": f"visitor{i}@example.com",
                "company": "Acme" if i == 0 else "Other",
                "message": "I would like to discuss a project.",
                "elapsed_ms": 5000,
            }, token="")
            self.assertEqual(response.status_code, 201)
            ids.append(response.json()["id"])

        spam = self.call("post", "/contact", {
            "name": "Bot", "email": "bot@example.com", "message": "Spam", "website": "filled",
        }, token="")
        self.assertEqual(spam.status_code, 201)
        self.assertEqual(Enquiry.objects.count(), 3)

        first = self.call("get", "/admin/enquiries?page=1&pageSize=2").json()
        second = self.call("get", "/admin/enquiries?page=2&pageSize=2").json()
        self.assertEqual(first["total"], 3)
        self.assertEqual(len(first["items"]), 2)
        self.assertEqual(len(second["items"]), 1)
        self.assertEqual({r["id"] for r in first["items"] + second["items"]}, set(ids))
        found = self.call("get", "/admin/enquiries?q=acme").json()
        self.assertEqual([r["id"] for r in found["items"]], [ids[0]])

        detail_path = f"/admin/enquiries/{ids[0]}"
        detail = self.call("get", detail_path).json()
        self.assertEqual(detail["adminMailStatus"], "skipped")
        self.assertIn("email delivery is disabled", detail["mailError"])
        self.assertEqual(self.call("patch", detail_path, {"status": "invalid"}).status_code, 400)
        updated = self.call("patch", detail_path, {"status": "read"}).json()
        self.assertEqual(updated["status"], "read")
        self.assertIsNotNone(updated["readAt"])
        self.assertEqual(self.call("get", "/admin/enquiries?status=read").json()["total"], 1)
        self.assertEqual(self.call("get", "/admin/enquiries?status=unread").json()["total"], 2)

        dashboard = self.call("get", "/admin/dashboard").json()
        self.assertEqual(dashboard["enquiries"]["total"], 3)
        self.assertEqual(dashboard["enquiries"]["unread"], 2)
        analytics = self.call("get", "/admin/analytics/overview?preset=today").json()
        self.assertEqual(analytics["leads"]["contactSubmissions"], 3)

        unread = self.call("patch", detail_path, {"status": "unread"}).json()
        self.assertIsNone(unread["readAt"])
        self.assertEqual(self.call("delete", detail_path).status_code, 200)
        self.assertEqual(self.call("get", detail_path).status_code, 404)
        for query in ("page=0", "pageSize=101", "status=unknown"):
            self.assertEqual(self.call("get", "/admin/enquiries?" + query).status_code, 400)

    def test_career_submission_download_and_deletion(self):
        headers = {"HTTP_AUTHORIZATION": "Bearer " + self.token, "HTTP_X_REQUESTED_WITH": "aimantra-admin"}
        payload = {
            "full_name": "Candidate",
            "email": "candidate@example.com",
            "phone": "9876543210",
            "position": "Engineer",
            "consent": "true",
        }
        invalid = self.client.post("/api/careers/apply", {
            **payload, "resume": SimpleUploadedFile("cv.pdf", b"not a pdf", content_type="application/pdf"),
        })
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(JobApplication.objects.count(), 0)

        response = self.client.post("/api/careers/apply", {
            **payload, "resume": SimpleUploadedFile("cv.pdf", PDF, content_type="application/pdf"),
        })
        self.assertEqual(response.status_code, 201, response.content)
        application = JobApplication.objects.get()
        stored = Path(self.temp.name) / "private" / application.resume_key
        self.assertEqual(stored.read_bytes(), PDF)

        url = f"/api/admin/applications/{application.id}/resume?delivery=json"
        self.assertEqual(Client().get(url).status_code, 401)
        download = self.client.get(url, **headers)
        self.assertEqual(download.status_code, 200)
        self.assertEqual(b"".join(download.streaming_content), PDF)
        self.assertIn("attachment", download["Content-Disposition"])
        # Release the file while keeping the PostgreSQL test connection open.
        for close in download._resource_closers:
            close()
        download._resource_closers.clear()

        cookie_client = Client()
        cookie_client.cookies[self._cookie_name()] = self.token
        cookie_download = cookie_client.get(url)
        self.assertEqual(cookie_download.status_code, 200)
        self.assertEqual(b"".join(cookie_download.streaming_content), PDF)
        for close in cookie_download._resource_closers:
            close()
        cookie_download._resource_closers.clear()

        path = f"/admin/applications/{application.id}"
        self.assertEqual(self.call("patch", path, {"status": "read"}).json()["status"], "read")
        self.assertEqual(self.call("get", "/admin/applications?status=read&q=Candidate").json()["total"], 1)
        self.assertEqual(self.call("get", "/admin/analytics/overview").json()["leads"]["jobApplications"], 1)
        self.assertEqual(self.call("delete", path).status_code, 200)
        self.assertFalse(stored.exists())
        self.assertEqual(self.client.get(url, **headers).status_code, 404)

    def _cookie_name(self):
        from django.conf import settings
        return settings.ADMIN_COOKIE_NAME

    def test_mail_settings_preview_and_validation(self):
        initial = self.call("get", "/admin/settings/mail").json()["templates"]
        templates = copy.deepcopy(initial)
        templates["autoReply"]["subject"] = "Hello {{firstName}}"
        templates["autoReply"]["body"] = "<script>alert(1)</script> {{name}}"

        preview = self.call("post", "/admin/settings/mail/preview", {"templates": templates})
        self.assertEqual(preview.status_code, 200)
        self.assertEqual(preview.json()["autoReply"]["subject"], "Hello Priya")
        self.assertNotIn("<script>", preview.json()["autoReply"]["html"])
        self.assertFalse(Setting.objects.filter(key="mail").exists())

        saved = self.call("put", "/admin/settings/mail", {"templates": templates})
        self.assertEqual(saved.status_code, 200)
        self.assertEqual(self.call("get", "/admin/settings/mail").json()["templates"], templates)

        invalid = copy.deepcopy(templates)
        invalid["autoReply"]["subject"] = ""
        self.assertEqual(self.call("put", "/admin/settings/mail", {"templates": invalid}).status_code, 400)
        self.assertEqual(self.call("get", "/admin/settings/mail").json()["templates"], templates)

    def test_uploaded_image_cms_history_and_deletion(self):
        headers = {"HTTP_AUTHORIZATION": "Bearer " + self.token, "HTTP_X_REQUESTED_WITH": "aimantra-admin"}
        upload = self.client.post(
            "/api/admin/uploads",
            {"file": SimpleUploadedFile("project.png", PNG, content_type="image/png")},
            **headers,
        )
        self.assertEqual(upload.status_code, 201)
        media = upload.json()
        media_path = f"/admin/media/{media['id']}"

        projects = copy.deepcopy(DEFAULTS["projects"])
        projects["items"][0]["desktop"] = media["url"]
        created = self.call("put", "/admin/content/projects", {"data": projects, "updatedAt": None})
        self.assertEqual(created.status_code, 200, created.content)
        self.assertEqual(self.call("get", "/content", token="").json()["sections"]["projects"], with_defaults("projects", projects))
        self.assertEqual(self.call("delete", media_path).status_code, 409)

        version = self.call("get", "/admin/content/projects").json()["updatedAt"]
        changed = copy.deepcopy(projects)
        changed["items"].pop(0)
        saved = self.call("put", "/admin/content/projects", {"data": changed, "updatedAt": version})
        self.assertEqual(saved.status_code, 200)
        self.assertEqual(self.call("put", "/admin/content/projects", {"data": projects, "updatedAt": version}).status_code, 409)

        revisions = self.call("get", "/admin/content/projects/revisions").json()
        revisions = revisions if isinstance(revisions, list) else revisions.get("items", revisions.get("revisions", []))
        self.assertEqual(len(revisions), 1)
        revision = self.call("get", f"/admin/content/projects/revisions/{revisions[0]['id']}").json()
        self.assertEqual(revision["data"], with_defaults("projects", projects))
        self.assertEqual(self.call("delete", media_path).status_code, 409)

        # Only the isolated test database is changed here.
        from content.models import ContentRevision
        ContentRevision.objects.filter(key="projects").delete()
        self.assertEqual(self.call("delete", media_path).status_code, 200)
        self.assertFalse(Media.objects.exists())
        self.assertFalse((Path(self.temp.name) / "public" / media["key"]).exists())
        self.assertEqual(self.call("delete", media_path).status_code, 404)

    def test_cms_settings_reference_and_invalid_versions(self):
        media = Media.objects.create(storage_key="media/settings.png", url="/api/uploads/media/settings.png", filename="settings.png", mime="image/png", size=1)
        Setting.objects.create(key="test", value={"image": media.url})
        self.assertEqual(self.call("delete", f"/admin/media/{media.id}").status_code, 409)

        for version in ("invalid", "2026-01-01T00:00:00", 123):
            response = self.call("put", "/admin/content/notFound", {"data": DEFAULTS["notFound"], "updatedAt": version})
            self.assertEqual(response.status_code, 400)
        self.assertFalse(ContentSection.objects.exists())
        self.assertEqual(self.call("get", "/admin/content/unknown-section").status_code, 404)

        listing = self.call("get", "/admin/content").json()
        self.assertEqual({row["key"] for row in listing}, set(DEFAULTS))
