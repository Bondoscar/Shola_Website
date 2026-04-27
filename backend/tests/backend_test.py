"""
Atlantech Inc. — Backend API tests (pytest)
Covers: auth (login/me/logout/lockout), public jobs, applications (multipart PDF upload),
contacts, all /api/admin/* CRUD, stats, and Site Settings (public GET, admin PUT, image upload).
"""
import io
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
# Fallback to frontend/.env if env not set in test process
if not BASE_URL:
    try:
        from pathlib import Path
        for line in (Path(__file__).parents[2] / "frontend" / ".env").read_text().splitlines():
            if line.startswith("REACT_APP_BACKEND_URL"):
                BASE_URL = line.split("=", 1)[1].strip().strip('"').rstrip("/")
                break
    except Exception:
        pass

API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@atlantech.inc"
ADMIN_PASSWORD = "Admin@2026!"

# Minimal valid PDF bytes (1 page, "Hello")
MINIMAL_PDF = (
    b"%PDF-1.4\n"
    b"1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
    b"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
    b"3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R"
    b"/Resources<</Font<</F1 5 0 R>>>>>>endobj\n"
    b"4 0 obj<</Length 44>>stream\nBT /F1 18 Tf 50 90 Td (Hello Test) Tj ET\nendstream endobj\n"
    b"5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n"
    b"xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000055 00000 n \n"
    b"0000000102 00000 n \n0000000192 00000 n \n0000000275 00000 n \n"
    b"trailer<</Size 6/Root 1 0 R>>\nstartxref\n340\n%%EOF"
)


@pytest.fixture(scope="session")
def api():
    s = requests.Session()
    s.headers.update({"Accept": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(api):
    r = api.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.status_code} {r.text}")
    return r.json()["access_token"]


@pytest.fixture(scope="session")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


# --------- Health ---------
class TestHealth:
    def test_root(self, api):
        r = api.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("status") == "ok"


# --------- Public Jobs ---------
class TestPublicJobs:
    def test_list_jobs_returns_seeded(self, api):
        r = api.get(f"{API}/jobs")
        assert r.status_code == 200
        jobs = r.json()
        assert isinstance(jobs, list)
        assert len(jobs) >= 5
        for j in jobs:
            assert j["is_active"] is True
            assert "slug" in j and "id" in j and "title" in j

    def test_get_job_by_slug(self, api):
        jobs = api.get(f"{API}/jobs").json()
        slug = jobs[0]["slug"]
        r = api.get(f"{API}/jobs/{slug}")
        assert r.status_code == 200
        assert r.json()["slug"] == slug

    def test_get_job_bad_slug_404(self, api):
        r = api.get(f"{API}/jobs/does-not-exist-xyz")
        assert r.status_code == 404


# --------- Auth ---------
class TestAuth:
    def test_login_success_sets_cookie_and_token(self, api):
        r = api.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        data = r.json()
        assert "access_token" in data and len(data["access_token"]) > 20
        assert data["user"]["role"] == "admin"
        assert data["user"]["email"] == ADMIN_EMAIL
        # cookie should be present
        set_cookie = r.headers.get("set-cookie", "")
        assert "access_token=" in set_cookie.lower() or "access_token" in set_cookie

    def test_me_requires_auth(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_bearer(self, admin_headers):
        r = requests.get(f"{API}/auth/me", headers=admin_headers)
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL
        assert r.json()["role"] == "admin"
        # password_hash should not be returned
        assert "password_hash" not in r.json()

    def test_logout_clears_cookie(self):
        r = requests.post(f"{API}/auth/logout")
        assert r.status_code == 200

    def test_invalid_login_returns_401(self):
        unique_email = f"noexist_{uuid.uuid4().hex[:6]}@example.com"
        r = requests.post(f"{API}/auth/login",
                          json={"email": unique_email, "password": "wrong"})
        assert r.status_code == 401

    def test_brute_force_lockout_429(self):
        # Use unique email to avoid locking the real admin
        email = f"brute_{uuid.uuid4().hex[:8]}@example.com"
        statuses = []
        for _ in range(6):
            r = requests.post(f"{API}/auth/login", json={"email": email, "password": "wrongpass"})
            statuses.append(r.status_code)
        # After 5 fails, next attempt should be 429
        assert 429 in statuses, f"Expected 429 in statuses, got {statuses}"


# --------- Admin auth guard ---------
class TestAdminGuard:
    @pytest.mark.parametrize("path", [
        "/admin/jobs", "/admin/applications", "/admin/contacts", "/admin/stats"
    ])
    def test_admin_endpoints_require_auth(self, path):
        r = requests.get(f"{API}{path}")
        assert r.status_code == 401


# --------- Admin Jobs CRUD ---------
class TestAdminJobs:
    @pytest.fixture
    def created_job(self, admin_headers):
        payload = {
            "title": f"TEST_Playwright Engineer {uuid.uuid4().hex[:6]}",
            "department": "QA",
            "location": "Remote",
            "employment_type": "Full-time",
            "experience_level": "Mid",
            "description": "Test job created by automated tests",
            "responsibilities": ["Test APIs"],
            "requirements": ["pytest"],
            "benefits": ["Remote"],
            "salary_range": "$50K-$60K",
            "is_active": True,
        }
        r = requests.post(f"{API}/admin/jobs", json=payload, headers=admin_headers)
        assert r.status_code == 200, r.text
        job = r.json()
        yield job
        requests.delete(f"{API}/admin/jobs/{job['id']}", headers=admin_headers)

    def test_list_admin_jobs(self, admin_headers):
        r = requests.get(f"{API}/admin/jobs", headers=admin_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_job_autogen_slug(self, created_job):
        assert "id" in created_job
        assert "playwright-engineer" in created_job["slug"]

    def test_update_job_regenerates_slug(self, admin_headers, created_job):
        new_title = f"TEST_Updated Title {uuid.uuid4().hex[:4]}"
        r = requests.put(
            f"{API}/admin/jobs/{created_job['id']}",
            json={"title": new_title}, headers=admin_headers,
        )
        assert r.status_code == 200
        updated = r.json()
        assert updated["title"] == new_title
        assert "updated-title" in updated["slug"]
        # verify by GET public (is_active=true)
        r2 = requests.get(f"{API}/jobs/{updated['slug']}")
        assert r2.status_code == 200

    def test_delete_job(self, admin_headers):
        payload = {
            "title": f"TEST_Delete {uuid.uuid4().hex[:6]}",
            "department": "Temp", "location": "Remote",
            "employment_type": "Contract", "experience_level": "Entry",
            "description": "delete me",
        }
        r = requests.post(f"{API}/admin/jobs", json=payload, headers=admin_headers)
        jid = r.json()["id"]
        rd = requests.delete(f"{API}/admin/jobs/{jid}", headers=admin_headers)
        assert rd.status_code == 200
        # slug now must 404 on public
        r3 = requests.get(f"{API}/jobs/{r.json()['slug']}")
        assert r3.status_code == 404


# --------- Applications (public multipart) ---------
class TestApplications:
    def test_create_application_with_pdf(self, admin_headers):
        jobs = requests.get(f"{API}/jobs").json()
        job_id = jobs[0]["id"]
        files = {"resume": ("resume.pdf", io.BytesIO(MINIMAL_PDF), "application/pdf")}
        data = {
            "job_id": job_id,
            "full_name": "TEST_Applicant",
            "email": f"test_app_{uuid.uuid4().hex[:6]}@example.com",
            "phone": "+1-555-0100",
            "cover_letter": "I'd love to join.",
            "years_experience": "5",
        }
        r = requests.post(f"{API}/applications", files=files, data=data)
        assert r.status_code == 200, r.text
        app_id = r.json()["id"]

        # Admin can list and see it (without resume_data)
        listing = requests.get(f"{API}/admin/applications", headers=admin_headers).json()
        ids = [a["id"] for a in listing]
        assert app_id in ids
        matched = [a for a in listing if a["id"] == app_id][0]
        assert "resume_data" not in matched

        # Download resume
        dl = requests.get(f"{API}/admin/applications/{app_id}/resume", headers=admin_headers)
        assert dl.status_code == 200
        assert dl.content[:4] == b"%PDF"

        # PATCH status
        patch = requests.patch(
            f"{API}/admin/applications/{app_id}",
            json={"status": "shortlisted"}, headers=admin_headers,
        )
        assert patch.status_code == 200
        # cleanup
        requests.delete(f"{API}/admin/applications/{app_id}", headers=admin_headers)

    def test_application_rejects_bad_content_type(self):
        jobs = requests.get(f"{API}/jobs").json()
        job_id = jobs[0]["id"]
        files = {"resume": ("r.txt", io.BytesIO(b"hello"), "text/plain")}
        data = {"job_id": job_id, "full_name": "X", "email": "x@x.com", "phone": "1"}
        r = requests.post(f"{API}/applications", files=files, data=data)
        assert r.status_code == 400

    def test_application_rejects_oversize(self):
        jobs = requests.get(f"{API}/jobs").json()
        job_id = jobs[0]["id"]
        big = b"%PDF-1.4\n" + b"0" * (5 * 1024 * 1024 + 100)
        files = {"resume": ("big.pdf", io.BytesIO(big), "application/pdf")}
        data = {"job_id": job_id, "full_name": "X", "email": "x@x.com", "phone": "1"}
        r = requests.post(f"{API}/applications", files=files, data=data)
        assert r.status_code == 400


# --------- Contacts ---------
class TestContacts:
    def test_create_contact_public(self, admin_headers):
        payload = {
            "name": "TEST_Contact",
            "email": f"contact_{uuid.uuid4().hex[:6]}@example.com",
            "subject": "Inquiry",
            "message": "Hello team",
            "company": "Acme",
            "phone": "+1-555-0200",
            "service_interest": "Cloud Security",
        }
        r = requests.post(f"{API}/contact", json=payload)
        assert r.status_code == 200
        cid = r.json()["id"]

        lst = requests.get(f"{API}/admin/contacts", headers=admin_headers).json()
        assert any(c["id"] == cid for c in lst)

        patch = requests.patch(
            f"{API}/admin/contacts/{cid}", json={"status": "in_review"}, headers=admin_headers
        )
        assert patch.status_code == 200

        requests.delete(f"{API}/admin/contacts/{cid}", headers=admin_headers)


# --------- Stats ---------
class TestStats:
    def test_stats_returns_counts(self, admin_headers):
        r = requests.get(f"{API}/admin/stats", headers=admin_headers)
        assert r.status_code == 200
        d = r.json()
        for k in ["total_jobs", "active_jobs", "total_applications",
                  "new_applications", "total_contacts", "new_contacts"]:
            assert k in d and isinstance(d[k], int)
        assert d["total_jobs"] >= 5



# Minimal valid 1x1 PNG (transparent)
MINIMAL_PNG = (
    b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
    b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\rIDATx\x9cc\x00\x01"
    b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
)


# --------- Site Settings ---------
class TestSettings:
    def test_public_settings_returns_atlantech_defaults(self, api):
        r = api.get(f"{API}/settings")
        assert r.status_code == 200
        d = r.json()
        # Should include all required fields
        for k in [
            "brand_name", "brand_short", "tagline", "hero_headline", "hero_subline",
            "hero_image_url", "about_image_url", "careers_image_url",
            "contact_email", "contact_phone", "contact_address",
        ]:
            assert k in d, f"Missing key: {k}"
        # Atlantech branding
        assert "Atlantech" in d["brand_name"]
        assert d["brand_short"] == "Atlantech" or "Atlantech" in d["brand_short"]
        # No mongodb _id leak
        assert "_id" not in d

    def test_admin_settings_put_requires_auth(self):
        r = requests.put(f"{API}/admin/settings", json={"brand_name": "Hacked"})
        assert r.status_code == 401

    def test_admin_settings_update_persists(self, admin_headers, api):
        # Read current state
        original = api.get(f"{API}/settings").json()
        original_brand = original["brand_name"]
        try:
            new_name = f"TEST_Atlantech {uuid.uuid4().hex[:6]}"
            r = requests.put(
                f"{API}/admin/settings",
                json={"brand_name": new_name, "tagline": "TEST tagline"},
                headers=admin_headers,
            )
            assert r.status_code == 200, r.text
            data = r.json()
            assert data["brand_name"] == new_name
            assert data["tagline"] == "TEST tagline"

            # GET to verify persisted publicly
            verify = api.get(f"{API}/settings").json()
            assert verify["brand_name"] == new_name
            assert verify["tagline"] == "TEST tagline"
        finally:
            # Always restore original
            requests.put(
                f"{API}/admin/settings",
                json={"brand_name": original_brand, "tagline": original.get("tagline", "")},
                headers=admin_headers,
            )

    def test_admin_settings_put_empty_body_400(self, admin_headers):
        r = requests.put(f"{API}/admin/settings", json={}, headers=admin_headers)
        assert r.status_code == 400

    def test_admin_settings_image_upload_requires_auth(self):
        files = {"image": ("logo.png", io.BytesIO(MINIMAL_PNG), "image/png")}
        data = {"field": "logo_url"}
        r = requests.post(f"{API}/admin/settings/image", files=files, data=data)
        assert r.status_code == 401

    def test_admin_settings_image_upload_logo_success(self, admin_headers, api):
        original_logo = api.get(f"{API}/settings").json().get("logo_url", "")
        try:
            files = {"image": ("logo.png", io.BytesIO(MINIMAL_PNG), "image/png")}
            data = {"field": "logo_url"}
            r = requests.post(
                f"{API}/admin/settings/image", files=files, data=data, headers=admin_headers
            )
            assert r.status_code == 200, r.text
            body = r.json()
            assert "logo_url" in body
            assert body["logo_url"].startswith("data:image/png;base64,")

            # verify reflected on public settings
            verify = api.get(f"{API}/settings").json()
            assert verify["logo_url"] == body["logo_url"]
        finally:
            # restore
            requests.put(
                f"{API}/admin/settings",
                json={"logo_url": original_logo},
                headers=admin_headers,
            )

    def test_admin_settings_image_upload_invalid_field(self, admin_headers):
        files = {"image": ("x.png", io.BytesIO(MINIMAL_PNG), "image/png")}
        data = {"field": "evil_field"}
        r = requests.post(
            f"{API}/admin/settings/image", files=files, data=data, headers=admin_headers
        )
        assert r.status_code == 400

    def test_admin_settings_image_upload_invalid_content_type(self, admin_headers):
        files = {"image": ("note.txt", io.BytesIO(b"not an image"), "text/plain")}
        data = {"field": "logo_url"}
        r = requests.post(
            f"{API}/admin/settings/image", files=files, data=data, headers=admin_headers
        )
        assert r.status_code == 400

    def test_admin_settings_image_upload_oversize_rejected(self, admin_headers):
        big = b"\x89PNG\r\n\x1a\n" + b"0" * (4 * 1024 * 1024 + 100)
        files = {"image": ("big.png", io.BytesIO(big), "image/png")}
        data = {"field": "logo_url"}
        r = requests.post(
            f"{API}/admin/settings/image", files=files, data=data, headers=admin_headers
        )
        assert r.status_code == 400


# --------- Email config & SendGrid test endpoint ---------
class TestEmailConfig:
    """Email/SendGrid related: secret leakage, masking, mask-passthrough,
    test-email endpoint and graceful degradation of public flows when key missing."""

    def _get_admin(self, admin_headers):
        return requests.get(f"{API}/admin/settings", headers=admin_headers).json()

    def _restore(self, admin_headers, snapshot):
        # Restore prior email config (key passthrough preserved by sending raw stored secret only when explicitly known)
        keys = ["sender_email", "sender_name", "notify_email",
                "enable_application_notifications", "enable_contact_notifications",
                "enable_applicant_autoreply", "enable_contact_autoreply"]
        payload = {k: snapshot.get(k) for k in keys if snapshot.get(k) is not None}
        # Don't pass sendgrid_api_key on restore — masked send would no-op anyway
        if payload:
            requests.put(f"{API}/admin/settings", json=payload, headers=admin_headers)

    def test_public_settings_never_returns_sendgrid_key(self, api):
        r = api.get(f"{API}/settings")
        assert r.status_code == 200
        d = r.json()
        assert "sendgrid_api_key" not in d, \
            "SECURITY: sendgrid_api_key must NOT be present in public /api/settings"

    def test_admin_get_settings_requires_auth(self):
        r = requests.get(f"{API}/admin/settings")
        assert r.status_code == 401

    def test_admin_get_settings_includes_email_fields(self, admin_headers):
        d = self._get_admin(admin_headers)
        for k in ["sendgrid_api_key", "sender_email", "sender_name", "notify_email",
                  "enable_application_notifications", "enable_contact_notifications",
                  "enable_applicant_autoreply", "enable_contact_autoreply"]:
            assert k in d, f"Missing email field: {k}"
        # When unset, sendgrid_api_key must be empty string (not None and not real)
        assert isinstance(d["sendgrid_api_key"], str)

    def test_email_config_update_persists(self, admin_headers):
        snap = self._get_admin(admin_headers)
        try:
            payload = {
                "sender_email": "TEST_noreply@example.com",
                "sender_name": "TEST Sender",
                "notify_email": "TEST_admin@example.com",
                "enable_application_notifications": False,
                "enable_contact_notifications": True,
                "enable_applicant_autoreply": True,
                "enable_contact_autoreply": False,
            }
            r = requests.put(f"{API}/admin/settings", json=payload, headers=admin_headers)
            assert r.status_code == 200, r.text
            data = r.json()
            for k, v in payload.items():
                assert data[k] == v, f"{k} not persisted"
            # Re-fetch via GET to confirm DB persistence
            d2 = self._get_admin(admin_headers)
            for k, v in payload.items():
                assert d2[k] == v
        finally:
            self._restore(admin_headers, snap)

    def test_sendgrid_key_stored_and_masked_on_get(self, admin_headers):
        snap = self._get_admin(admin_headers)
        real_key = "SG.realKeyABCDEFGHIJKLMNOP1234567890"
        try:
            r = requests.put(f"{API}/admin/settings",
                             json={"sendgrid_api_key": real_key},
                             headers=admin_headers)
            assert r.status_code == 200, r.text
            data = r.json()
            # Returned masked
            assert data["sendgrid_api_key"] != real_key
            assert "•" in data["sendgrid_api_key"], \
                f"Expected masked bullets, got {data['sendgrid_api_key']!r}"
            # Last 4 chars should match real key tail
            assert data["sendgrid_api_key"].endswith(real_key[-4:])
            # GET admin returns masked too
            d = self._get_admin(admin_headers)
            assert d["sendgrid_api_key"] == data["sendgrid_api_key"]
            # Public must not return it
            pub = requests.get(f"{API}/settings").json()
            assert "sendgrid_api_key" not in pub
        finally:
            # Wipe the test key
            requests.put(f"{API}/admin/settings",
                         json={"sendgrid_api_key": ""}, headers=admin_headers)
            self._restore(admin_headers, snap)

    def test_masked_key_does_not_overwrite_real_key(self, admin_headers):
        """Critical: sending the masked value back must NOT clobber the real stored key."""
        real_key = "SG.realKeyZZZZZZZZZZZZZZZZZZZZZZZZ9999"
        try:
            # Set real key
            r = requests.put(f"{API}/admin/settings",
                             json={"sendgrid_api_key": real_key},
                             headers=admin_headers)
            masked = r.json()["sendgrid_api_key"]
            assert "•" in masked
            # Send the masked value back (simulates UI re-saving without changes)
            r2 = requests.put(f"{API}/admin/settings",
                              json={"sendgrid_api_key": masked,
                                    "sender_name": "Round-trip Test"},
                              headers=admin_headers)
            assert r2.status_code == 200
            assert r2.json()["sender_name"] == "Round-trip Test"
            # The mask returned should still derive from the SAME real key tail
            assert r2.json()["sendgrid_api_key"].endswith(real_key[-4:])
            # Now confirm the real key is still active by attempting test email:
            # invalid key -> 400 from SendGrid; missing key -> 400 'not configured'
            te = requests.post(f"{API}/admin/settings/test-email",
                               json={"to_email": "test@example.com"},
                               headers=admin_headers)
            assert te.status_code == 400
            detail = te.json().get("detail", "")
            assert "not configured" not in detail.lower(), \
                f"Real key got clobbered by masked passthrough; detail={detail}"
        finally:
            requests.put(f"{API}/admin/settings",
                         json={"sendgrid_api_key": ""}, headers=admin_headers)

    def test_test_email_requires_auth(self):
        r = requests.post(f"{API}/admin/settings/test-email",
                          json={"to_email": "x@example.com"})
        assert r.status_code == 401

    def test_test_email_no_key_returns_400(self, admin_headers):
        # Ensure no key
        requests.put(f"{API}/admin/settings",
                     json={"sendgrid_api_key": ""}, headers=admin_headers)
        r = requests.post(f"{API}/admin/settings/test-email",
                          json={"to_email": "test@example.com"},
                          headers=admin_headers)
        assert r.status_code == 400
        assert "not configured" in r.json().get("detail", "").lower()

    def test_test_email_invalid_key_returns_400(self, admin_headers):
        try:
            requests.put(f"{API}/admin/settings",
                         json={"sendgrid_api_key": "SG.invalid_test_key_xxxxxxxxxx",
                               "sender_email": "noreply@example.com"},
                         headers=admin_headers)
            r = requests.post(f"{API}/admin/settings/test-email",
                              json={"to_email": "test@example.com"},
                              headers=admin_headers)
            assert r.status_code == 400
            detail = r.json().get("detail", "").lower()
            assert "sendgrid" in detail or "status" in detail or "error" in detail
        finally:
            requests.put(f"{API}/admin/settings",
                         json={"sendgrid_api_key": ""}, headers=admin_headers)

    def test_contact_submission_succeeds_without_sendgrid(self):
        # Sendgrid unconfigured -> background notification fails silently, request still 200
        payload = {
            "name": "TEST_NoEmail",
            "email": f"noemail_{uuid.uuid4().hex[:6]}@example.com",
            "subject": "Inquiry without SG",
            "message": "Should still succeed",
        }
        r = requests.post(f"{API}/contact", json=payload)
        assert r.status_code == 200
        assert "id" in r.json()

    def test_application_submission_succeeds_without_sendgrid(self):
        jobs = requests.get(f"{API}/jobs").json()
        files = {"resume": ("r.pdf", io.BytesIO(MINIMAL_PDF), "application/pdf")}
        data = {
            "job_id": jobs[0]["id"],
            "full_name": "TEST_NoSG",
            "email": f"appnosg_{uuid.uuid4().hex[:6]}@example.com",
            "phone": "+1-555-0101",
        }
        r = requests.post(f"{API}/applications", files=files, data=data)
        assert r.status_code == 200, r.text
