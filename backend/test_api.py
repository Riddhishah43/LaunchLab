import os
import tempfile
import unittest

# Configure isolated test DB and offline fallback before importing app
_TEST_DB = os.path.join(tempfile.gettempdir(), "startup_validator_test.db")
if os.path.exists(_TEST_DB):
    os.remove(_TEST_DB)

os.environ["DATABASE_URL"] = "sqlite:///" + _TEST_DB.replace("\\", "/")
os.environ["OPENROUTER_API_KEY"] = ""

from fastapi.testclient import TestClient  # noqa: E402
from api.index import app as vercel_app  # noqa: E402
from database import engine  # noqa: E402
from main import app  # noqa: E402


class PlatformIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client_ctx = TestClient(app)
        cls.client = cls.client_ctx.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client_ctx.__exit__(None, None, None)
        engine.dispose()
        if os.path.exists(_TEST_DB):
            os.remove(_TEST_DB)

    def test_01_health_and_auth_required_for_analyze(self):
        self.assertIs(vercel_app, app)
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

        # Unauthenticated /analyze must be rejected
        guest_res = self.client.post(
            "/analyze",
            json={"idea": "AI tutor for school math students"},
        )
        self.assertEqual(guest_res.status_code, 401)

        # Register and authenticate
        reg = self.client.post(
            "/auth/register",
            json={
                "name": "Aarav",
                "email": "aarav@example.com",
                "password": "password123",
                "stage": "College Student",
            },
        )
        self.assertEqual(reg.status_code, 201)
        headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

        empty = self.client.post("/analyze", json={"idea": "   "}, headers=headers)
        self.assertEqual(empty.status_code, 400)

        res = self.client.post(
            "/analyze",
            json={
                "idea": "B2B SaaS platform helping college clubs manage budgets and sponsorships",
                "industry": "EdTech",
                "target_audience": "Student organizations",
                "country": "India",
            },
            headers=headers,
        )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["analysis_mode"], "local_dataset")
        self.assertIn("score_breakdown", body["details"])
        self.assertEqual(len(body["details"]["score_breakdown"]), 5)
        self.assertEqual(len(body["details"]["lean_canvas"]), 9)
        self.assertEqual(len(body["details"]["interview_questions"]), 5)
        self.assertEqual(len(body["details"]["mvp_checklist"]), 4)

    def test_02_auth_workspace_versions_mentor_and_community(self):
        # Register founder 1
        reg1 = self.client.post(
            "/auth/register",
            json={
                "name": "Riya",
                "email": "riya@example.com",
                "password": "password123",
                "stage": "College Student",
            },
        )
        self.assertEqual(reg1.status_code, 201)
        h1 = {"Authorization": f"Bearer {reg1.json()['access_token']}"}

        # Duplicate email blocked
        dup = self.client.post(
            "/auth/register",
            json={
                "name": "Riya 2",
                "email": "riya@example.com",
                "password": "password123",
            },
        )
        self.assertEqual(dup.status_code, 409)

        # Login works
        login = self.client.post(
            "/auth/login",
            json={"email": "riya@example.com", "password": "password123"},
        )
        self.assertEqual(login.status_code, 200)

        # Create idea (v1)
        created = self.client.post(
            "/ideas",
            json={
                "title": "CampusMeal",
                "idea": "Subscription meal plans from home chefs for hostel students",
                "industry": "E-Commerce",
                "target_audience": "Hostel students",
                "country": "India",
                "is_public": False,
            },
            headers=h1,
        )
        self.assertEqual(created.status_code, 201)
        idea_id = created.json()["id"]
        self.assertEqual(len(created.json()["versions"]), 1)

        # Iterate idea (v2)
        reanalyzed = self.client.post(
            f"/ideas/{idea_id}/reanalyze",
            json={
                "idea": "B2B2C subscription tiffin platform connecting verified home chefs with college hostels using weekly prepaid plans",
                "industry": "E-Commerce",
                "target_audience": "University hostel students",
                "country": "India",
            },
            headers=h1,
        )
        self.assertEqual(reanalyzed.status_code, 200)
        self.assertEqual(len(reanalyzed.json()["versions"]), 2)
        self.assertEqual(reanalyzed.json()["versions"][0]["version_number"], 2)

        # Phase 3: Mentor chat
        chat = self.client.post(
            f"/ideas/{idea_id}/chat",
            json={"message": "How do I get my first 10 users?"},
            headers=h1,
        )
        self.assertEqual(chat.status_code, 200)
        self.assertEqual(len(chat.json()), 2)
        self.assertEqual(chat.json()[1]["role"], "assistant")

        # Private idea hidden from community
        hidden = self.client.get(f"/community/ideas/{idea_id}")
        self.assertEqual(hidden.status_code, 404)

        # Publish to community
        pub = self.client.patch(
            f"/ideas/{idea_id}/visibility",
            json={"is_public": True},
            headers=h1,
        )
        self.assertEqual(pub.status_code, 200)
        self.assertTrue(pub.json()["is_public"])

        # Register peer founder 2, upvote & comment
        reg2 = self.client.post(
            "/auth/register",
            json={
                "name": "Kabir",
                "email": "kabir@example.com",
                "password": "password123",
                "stage": "First-Time Founder",
            },
        )
        h2 = {"Authorization": f"Bearer {reg2.json()['access_token']}"}

        upvote = self.client.post(f"/community/ideas/{idea_id}/upvote", headers=h2)
        self.assertEqual(upvote.status_code, 200)
        self.assertEqual(upvote.json()["upvotes_count"], 1)
        self.assertTrue(upvote.json()["viewer_has_upvoted"])

        fb = self.client.post(
            f"/community/ideas/{idea_id}/feedback",
            json={"category": "Suggestion", "comment": "Start with one hostel wing first."},
            headers=h2,
        )
        self.assertEqual(fb.status_code, 201)

        pub_detail = self.client.get(f"/community/ideas/{idea_id}", headers=h2)
        self.assertEqual(pub_detail.status_code, 200)
        self.assertEqual(len(pub_detail.json()["feedback"]), 1)

        # Delete idea
        deleted = self.client.delete(f"/ideas/{idea_id}", headers=h1)
        self.assertEqual(deleted.status_code, 204)


if __name__ == "__main__":
    unittest.main()
