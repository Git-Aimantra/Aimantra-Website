import copy
import itertools
import json
from unittest.mock import patch

from django.test import TestCase

from accounts.models import Admin
from accounts.services.session_service import issue_session
from content.models import ContentRevision, ContentSection
from content.services.content_service import DEFAULTS, check_content, with_defaults
from django.http import HttpResponse


class ContentApiTests(TestCase):
    def setUp(self):
        self.admin = Admin.objects.create(email="admin@example.com", password_hash="unused")
        token = issue_session(HttpResponse(), self.admin)
        self.headers = {"HTTP_AUTHORIZATION": "Bearer " + token, "HTTP_X_REQUESTED_WITH": "aimantra-admin"}

    def put(self, key, data, **extra):
        return self.client.put(
            f"/api/admin/content/{key}",
            data=json.dumps({"data": data, **extra}),
            content_type="application/json",
            **self.headers,
        )

    def test_default_sections_are_valid(self):
        for key, data in DEFAULTS.items():
            with self.subTest(section=key):
                self.assertEqual(check_content(key, data), [])

    def test_reordered_slides_and_services_can_be_saved(self):
        deck = copy.deepcopy(DEFAULTS["deck"])
        deck["slides"][4], deck["slides"][16] = deck["slides"][16], deck["slides"][4]
        self.assertEqual(self.put("deck", deck).status_code, 200)
        self.assertEqual(ContentSection.objects.get(key="deck").data, deck)

        for order in itertools.permutations(range(4)):
            services = copy.deepcopy(DEFAULTS["servicesPage"])
            services["details"] = [services["details"][i] for i in order]
            self.assertEqual(check_content("servicesPage", services), [], order)

    def test_invalid_types_are_still_rejected(self):
        deck = copy.deepcopy(DEFAULTS["deck"])
        deck["slides"][4]["steps"] = ["wrong type"]
        self.assertEqual(self.put("deck", deck).status_code, 400)
        self.assertEqual(self.put("hero", []).status_code, 400)

    def test_required_unique_and_safe_values(self):
        projects = copy.deepcopy(DEFAULTS["projects"])
        projects["items"][1]["id"] = projects["items"][0]["id"]
        self.assertEqual(self.put("projects", projects).status_code, 400)

        projects = copy.deepcopy(DEFAULTS["projects"])
        projects["items"][0]["desktop"] = ""
        self.assertEqual(self.put("projects", projects).status_code, 400)

        projects = copy.deepcopy(DEFAULTS["projects"])
        projects["items"][0]["url"] = "java\nscript:alert(1)"
        self.assertEqual(self.put("projects", projects).status_code, 400)

        careers = copy.deepcopy(DEFAULTS["careers"])
        careers["openings"] = [123]
        self.assertEqual(self.put("careers", careers).status_code, 400)
        careers["openings"] = [{"id": "engineer", "title": "Engineer"}]
        self.assertEqual(self.put("careers", careers).status_code, 200)

        self.assertFalse(ContentSection.objects.filter(key="projects").exists())

    def test_empty_lists_are_saved_and_published(self):
        faq = copy.deepcopy(DEFAULTS["faq"])
        faq["items"] = []
        self.assertEqual(self.put("faq", faq).status_code, 200)
        public = self.client.get("/api/content").json()
        self.assertEqual(public["sections"]["faq"]["items"], [])

    def test_stale_save_returns_conflict_and_keeps_saved_content(self):
        first = copy.deepcopy(DEFAULTS["notFound"])
        created = self.put("notFound", first, updatedAt=None)
        self.assertEqual(created.status_code, 200)
        version = self.client.get("/api/admin/content/notFound", **self.headers).json()["updatedAt"]

        second = {**first, "title": "Second"}
        saved = self.put("notFound", second, updatedAt=version)
        self.assertEqual(saved.status_code, 200)

        stale = self.put("notFound", {**first, "title": "Stale"}, updatedAt=version)
        self.assertEqual(stale.status_code, 409)
        self.assertEqual(ContentSection.objects.get(key="notFound").data, second)
        self.assertEqual(ContentRevision.objects.filter(key="notFound").count(), 1)

        # Existing clients that don't send a version remain supported.
        self.assertEqual(self.put("notFound", first).status_code, 200)

    def test_failed_save_rolls_back_revision(self):
        first = copy.deepcopy(DEFAULTS["notFound"])
        ContentSection.objects.create(key="notFound", data=first)
        with patch.object(ContentSection, "save", side_effect=RuntimeError("save failed")):
            with self.assertLogs("aimantra", level="ERROR"):
                response = self.put("notFound", {**first, "title": "Changed"})
            self.assertEqual(response.status_code, 500)
        self.assertEqual(ContentSection.objects.get(key="notFound").data, first)
        self.assertEqual(ContentRevision.objects.count(), 0)

    def test_hidden_section_and_project_can_be_saved(self):
        faq = copy.deepcopy(DEFAULTS["faq"])
        faq["visible"] = False
        self.assertEqual(self.put("faq", faq).status_code, 200)
        public = self.client.get("/api/content").json()
        self.assertFalse(public["sections"]["faq"]["visible"])

        projects = copy.deepcopy(DEFAULTS["projects"])
        projects["items"][0]["visible"] = False
        self.assertEqual(self.put("projects", projects).status_code, 200)
        public = self.client.get("/api/content").json()
        self.assertFalse(public["sections"]["projects"]["items"][0]["visible"])
        self.assertTrue(with_defaults("projects")["items"][0]["visible"])

    def test_save_requires_admin(self):
        response = self.client.put(
            "/api/admin/content/faq",
            data=json.dumps({"data": DEFAULTS["faq"]}),
            content_type="application/json",
            HTTP_X_REQUESTED_WITH="aimantra-admin",
        )
        self.assertEqual(response.status_code, 401)
