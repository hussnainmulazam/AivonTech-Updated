"""Tests for authentication, refresh token rotation, verification, password reset, and OAuth."""

from fastapi.responses import RedirectResponse
from fastapi.testclient import TestClient
import pytest
from sqlmodel import Session, select

from app.models.user import OAuthAccount, RefreshToken, User
from app.services import email as email_service


def test_health_and_ready(client: TestClient):
    res_health = client.get("/health")
    assert res_health.status_code == 200
    assert res_health.json() == {"status": "ok"}

    res_ready = client.get("/ready")
    assert res_ready.status_code == 200
    assert res_ready.json()["status"] == "ready"

    res_sess = client.get("/api/v1/auth/session")
    assert res_sess.status_code == 200
    assert res_sess.json() == {"authenticated": False, "user": None}


def test_signup_weak_password_rejected(client: TestClient):
    res = client.post(
        "/api/v1/auth/signup",
        json={"email": "user@example.com", "name": "Jane Doe", "password": "weak"},
    )
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "validation_error"


def test_signup_verify_login_refresh_reuse_and_logout(
    client: TestClient,
    session: Session,
    monkeypatch: pytest.MonkeyPatch,
):
    captured_tokens: list[str] = []

    async def fake_send_verify(*, to_email: str, name: str, token: str) -> None:
        captured_tokens.append(token)

    monkeypatch.setattr("app.api.v1.auth.send_verification_email", fake_send_verify)

    # 1. Signup
    res = client.post(
        "/api/v1/auth/signup",
        json={"email": "Alice@Example.com", "name": "Alice Smith", "password": "StrongPassword!1"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["user"]["email"] == "alice@example.com"
    assert body["user"]["is_verified"] is False
    assert "aivontech_access_token" in client.cookies
    assert "aivontech_refresh_token" in client.cookies
    assert len(captured_tokens) == 1

    # Duplicate signup returns generic 400 (no account takeover)
    dup = client.post(
        "/api/v1/auth/signup",
        json={"email": "alice@example.com", "name": "Alice", "password": "StrongPassword!1"},
    )
    assert dup.status_code == 400

    # 2. Verify email
    verify_res = client.post("/api/v1/auth/verify-email", json={"token": captured_tokens[0]})
    assert verify_res.status_code == 200

    me_res = client.get("/api/v1/auth/me")
    assert me_res.status_code == 200
    assert me_res.json()["is_verified"] is True

    # Reusing verification token fails
    reuse_verify = client.post("/api/v1/auth/verify-email", json={"token": captured_tokens[0]})
    assert reuse_verify.status_code == 400

    # 3. Refresh token rotation and reuse detection
    old_refresh = client.cookies.get("aivontech_refresh_token")
    assert old_refresh
    refresh_res = client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200
    new_refresh = client.cookies.get("aivontech_refresh_token")
    assert new_refresh and new_refresh != old_refresh

    # Simulate attacker replaying old_refresh -> must return 401 AND revoke family!
    client.cookies.clear()
    client.cookies.set("aivontech_refresh_token", old_refresh)
    replay_res = client.post("/api/v1/auth/refresh")
    assert replay_res.status_code == 401

    # Now even the newer token in that family must be revoked
    client.cookies.clear()
    client.cookies.set("aivontech_refresh_token", new_refresh)
    family_revoked_res = client.post("/api/v1/auth/refresh")
    assert family_revoked_res.status_code == 401

    # 4. Login with wrong password returns generic 401
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "alice@example.com", "password": "WrongPassword!1"},
    )
    assert bad_login.status_code == 401
    assert bad_login.json()["error"]["message"] == "Invalid email or password."

    # 5. Valid login + logout
    client.cookies.clear()
    good_login = client.post(
        "/api/v1/auth/login",
        json={"email": "alice@example.com", "password": "StrongPassword!1"},
    )
    assert good_login.status_code == 200
    logout_res = client.post("/api/v1/auth/logout")
    assert logout_res.status_code == 200

    active_tokens = session.exec(
        select(RefreshToken).where(RefreshToken.revoked == False)  # noqa: E712
    ).all()
    assert len(active_tokens) == 0


def test_forgot_and_reset_password(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
):
    reset_tokens: list[str] = []

    async def fake_send_reset(*, to_email: str, name: str, token: str) -> None:
        reset_tokens.append(token)

    monkeypatch.setattr("app.api.v1.auth.send_password_reset_email", fake_send_reset)

    client.post(
        "/api/v1/auth/signup",
        json={"email": "bob@example.com", "name": "Bob Builder", "password": "OldPassword!1"},
    )

    # Unknown email still returns generic 200 (no enumeration)
    unknown_res = client.post("/api/v1/auth/forgot-password", json={"email": "nobody@example.com"})
    assert unknown_res.status_code == 200
    assert len(reset_tokens) == 0

    known_res = client.post("/api/v1/auth/forgot-password", json={"email": "bob@example.com"})
    assert known_res.status_code == 200
    assert len(reset_tokens) == 1

    reset_res = client.post(
        "/api/v1/auth/reset-password",
        json={"token": reset_tokens[0], "new_password": "NewPassword!2"},
    )
    assert reset_res.status_code == 200

    old_login = client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "OldPassword!1"},
    )
    assert old_login.status_code == 401

    new_login = client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "NewPassword!2"},
    )
    assert new_login.status_code == 200


def test_google_oauth_callback_creates_and_links_user(
    client: TestClient,
    session: Session,
    monkeypatch: pytest.MonkeyPatch,
):
    class FakeGoogleClient:
        async def authorize_redirect(self, request, redirect_uri: str):
            return RedirectResponse(url=f"https://accounts.google.com/o/oauth2/v2/auth?redirect_uri={redirect_uri}")

        async def authorize_access_token(self, request):
            return {
                "access_token": "fake-google-token",
                "userinfo": {
                    "sub": "google-sub-12345",
                    "email": "oauth.user@example.com",
                    "email_verified": True,
                    "name": "OAuth User",
                    "picture": "https://example.com/avatar.png",
                },
            }

    monkeypatch.setattr("app.api.v1.auth.get_oauth_client", lambda provider: FakeGoogleClient())

    # 1. Login redirect
    login_redirect = client.get("/api/v1/auth/google/login", follow_redirects=False)
    assert login_redirect.status_code in (302, 307)
    assert "accounts.google.com" in login_redirect.headers["location"]

    # 2. First callback creates User + OAuthAccount and sets HttpOnly cookies
    cb_res = client.get("/api/v1/auth/google/callback", follow_redirects=False)
    assert cb_res.status_code == 302
    assert cb_res.headers["location"].endswith("/dashboard")
    assert "aivontech_access_token" in client.cookies
    assert "aivontech_refresh_token" in client.cookies

    me = client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "oauth.user@example.com"
    assert me.json()["is_verified"] is True

    # 3. Linking to an existing password user with matching verified email
    client.post("/api/v1/auth/logout")
    client.post(
        "/api/v1/auth/signup",
        json={"email": "existing@example.com", "name": "Existing User", "password": "StrongPassword!1"},
    )

    class FakeGoogleClientExisting(FakeGoogleClient):
        async def authorize_access_token(self, request):
            return {
                "access_token": "fake-google-token-2",
                "userinfo": {
                    "sub": "google-sub-99999",
                    "email": "existing@example.com",
                    "email_verified": True,
                    "name": "Existing User",
                },
            }

    monkeypatch.setattr("app.api.v1.auth.get_oauth_client", lambda provider: FakeGoogleClientExisting())
    cb2 = client.get("/api/v1/auth/google/callback", follow_redirects=False)
    assert cb2.status_code == 302

    user = session.exec(select(User).where(User.email == "existing@example.com")).first()
    assert user is not None
    assert user.is_verified is True
    acct = session.exec(select(OAuthAccount).where(OAuthAccount.user_id == user.id)).first()
    assert acct is not None
    assert acct.provider == "google"
    assert acct.provider_user_id == "google-sub-99999"

    # 4. Root callback support when GOOGLE_REDIRECT_URI=http://localhost:8000
    root_cb = client.get("/?code=mock-code&state=mock-state", follow_redirects=False)
    assert root_cb.status_code == 302
    assert root_cb.headers["location"].endswith("/dashboard")


def test_public_signup_cannot_assign_admin_role(client: TestClient):
    res = client.post(
        "/api/v1/auth/signup",
        json={
            "email": "attacker@example.com",
            "name": "Role Escalation",
            "password": "StrongPassword!1",
            "role": "admin",
        },
    )
    assert res.status_code == 422

    normal = client.post(
        "/api/v1/auth/signup",
        json={
            "email": "normal.user@example.com",
            "name": "Normal User",
            "password": "StrongPassword!1",
        },
    )
    assert normal.status_code == 201
    assert normal.json()["user"]["role"] == "user"

    # Unauthenticated and non-admin requests to admin endpoints return 401/403
    assert client.get("/api/v1/users").status_code == 403
    client.post("/api/v1/auth/logout")
    assert client.get("/api/v1/users").status_code == 401


def test_seed_admin_idempotent_and_force_and_first_login_password_change(
    client: TestClient,
    session: Session,
):
    from scripts.seed_admin import seed_admin

    email = "seeded-admin@example.com"
    temp_pass = "initialtempsecret"
    updated_temp = "rotatedtempsecret"

    assert seed_admin(session, email=email, password=temp_pass, force=False) == "created"
    assert seed_admin(session, email=email, password=updated_temp, force=False) == "skipped"

    row = session.exec(select(User).where(User.email == email)).first()
    assert row is not None
    assert row.role == "admin"
    assert row.is_verified is True
    assert row.must_change_password is True
    assert row.hashed_password is not None
    assert row.hashed_password.startswith("$argon2id$")

    # Log in via admin endpoint -> must_change_password is True
    login_res = client.post(
        "/api/v1/auth/admin/login",
        json={"email": email, "password": temp_pass},
    )
    assert login_res.status_code == 200
    assert login_res.json()["user"]["must_change_password"] is True

    # Change password on first login -> enforces strong password and clears flag
    weak_res = client.post(
        "/api/v1/auth/change-password",
        json={"current_password": temp_pass, "new_password": "weak"},
    )
    assert weak_res.status_code == 422

    change_res = client.post(
        "/api/v1/auth/change-password",
        json={"current_password": temp_pass, "new_password": "StrongAdminPass!99"},
    )
    assert change_res.status_code == 200
    assert change_res.json()["user"]["must_change_password"] is False

    # Passing --force updates hash back to configured seed secret and resets flag
    assert seed_admin(session, email=email, password=updated_temp, force=True) == "updated"
    refreshed = client.post(
        "/api/v1/auth/admin/login",
        json={"email": email, "password": updated_temp},
    )
    assert refreshed.status_code == 200
    assert refreshed.json()["user"]["must_change_password"] is True


def test_admin_login_rate_limit_and_generic_errors(client: TestClient, admin_user: User):
    # Unknown email returns generic 401
    unknown_res = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "nobody@example.com", "password": "WrongPassword!1"},
        headers={"X-Forwarded-For": "10.0.0.10"},
    )
    assert unknown_res.status_code == 401
    assert "Invalid email or password." in unknown_res.text

    # Regular user attempting admin login gets identical generic 401
    client.post(
        "/api/v1/auth/signup",
        json={"email": "member@example.com", "name": "Member", "password": "MemberPass!123"},
    )
    client.post("/api/v1/auth/logout")
    member_res = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "member@example.com", "password": "MemberPass!123"},
        headers={"X-Forwarded-For": "10.0.0.11"},
    )
    assert member_res.status_code == 401
    assert "Invalid email or password." in member_res.text

    # 5 failed attempts on admin email -> 6th blocked with 429
    for _ in range(5):
        r = client.post(
            "/api/v1/auth/admin/login",
            json={"email": admin_user.email, "password": "WrongPassword!9"},
            headers={"X-Forwarded-For": "10.0.0.12"},
        )
        assert r.status_code == 401
        assert "Invalid email or password." in r.text

    locked = client.post(
        "/api/v1/auth/admin/login",
        json={"email": admin_user.email, "password": "AdminPass!123"},
        headers={"X-Forwarded-For": "10.0.0.12"},
    )
    assert locked.status_code == 429


def test_vercel_settings_override_localhost_defaults(monkeypatch: pytest.MonkeyPatch):
    from app.core.config import get_settings

    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("FRONTEND_URL", "http://localhost:3000")
    monkeypatch.setenv("BACKEND_URL", "http://localhost:8000")
    monkeypatch.setenv("GOOGLE_REDIRECT_URI", "http://localhost:8000")
    monkeypatch.setenv("COOKIE_SECURE", "false")
    get_settings.cache_clear()

    cfg = get_settings()
    assert cfg.FRONTEND_URL == "https://aivontechfrontend.vercel.app"
    assert cfg.BACKEND_URL == "https://aivontechbackend.vercel.app"
    assert cfg.GOOGLE_REDIRECT_URI == "https://aivontechbackend.vercel.app/api/v1/auth/google/callback"
    assert cfg.COOKIE_SECURE is True
    assert "https://aivontechfrontend.vercel.app" in cfg.CORS_ORIGINS
    get_settings.cache_clear()


def test_cross_origin_oauth_handoff_exchange(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
):
    from app.core.config import get_settings

    monkeypatch.setenv("FRONTEND_URL", "https://aivontechfrontend.vercel.app")
    monkeypatch.setenv("BACKEND_URL", "https://aivontechbackend.vercel.app")
    monkeypatch.setenv(
        "GOOGLE_REDIRECT_URI",
        "https://aivontechbackend.vercel.app/api/v1/auth/google/callback",
    )
    monkeypatch.setenv("COOKIE_SECURE", "false")
    get_settings.cache_clear()

    class FakeGoogleVercelClient:
        async def authorize_access_token(self, request):
            return {
                "access_token": "fake-vercel-token",
                "userinfo": {
                    "sub": "google-sub-vercel-1",
                    "email": "vercel.oauth@example.com",
                    "email_verified": True,
                    "name": "Vercel OAuth User",
                },
            }

    monkeypatch.setattr("app.api.v1.auth.get_oauth_client", lambda provider: FakeGoogleVercelClient())

    cb_res = client.get("/api/v1/auth/google/callback", follow_redirects=False)
    assert cb_res.status_code == 302
    loc = cb_res.headers["location"]
    assert loc.startswith("https://aivontechfrontend.vercel.app/api/v1/auth/oauth/exchange?code=")
    assert "aivontech_access_token" not in cb_res.cookies

    handoff_path = "/api/v1/auth/oauth/exchange?" + loc.split("?", 1)[1]
    ex_res = client.get(handoff_path, follow_redirects=False)
    assert ex_res.status_code == 302
    assert ex_res.headers["location"] == "https://aivontechfrontend.vercel.app/dashboard"
    assert "aivontech_access_token" in client.cookies
    assert "aivontech_refresh_token" in client.cookies

    # Token is single-use; replaying fails cleanly back to /login?error=...
    replay_res = client.get(handoff_path, follow_redirects=False)
    assert replay_res.status_code == 302
    assert replay_res.headers["location"] == "https://aivontechfrontend.vercel.app/login?error=oauth_authentication_failed"
    get_settings.cache_clear()


