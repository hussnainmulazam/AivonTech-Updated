"""Tests for contact, newsletter, careers (jobs + resume upload), AI Sentinel chat, and admin RBAC."""

from types import SimpleNamespace

from fastapi.testclient import TestClient
import pytest

from app.core.config import get_settings
from app.models.user import User


def _login(client: TestClient, email: str, password: str) -> None:
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200


def test_contact_submission_honeypot_and_admin_flow(client: TestClient, admin_user: User):
    # Honeypot filled -> rejected
    spam = client.post(
        "/api/v1/contact",
        json={
            "full_name": "Spam Bot",
            "email": "spam@example.com",
            "service_needed": "AI & Automation Solutions",
            "message": "Buy something cheap right now!",
            "website_hp": "http://spam.invalid",
        },
    )
    assert spam.status_code == 400

    # Valid submission
    ok = client.post(
        "/api/v1/contact",
        json={
            "full_name": "Jane Doe",
            "email": "jane@company.com",
            "phone": "+1 555 000 0000",
            "company": "Quantum Inc.",
            "service_needed": "Agentic AI Systems",
            "estimated_budget": "$50k - $100k",
            "message": "We need a multi-agent workflow deployed on AWS EKS.",
        },
    )
    assert ok.status_code == 201
    contact_id = ok.json()["id"]
    assert ok.json()["status"] == "new"

    # Unauthenticated cannot list all contacts
    assert client.get("/api/v1/contact").status_code == 401

    # Admin can list and update status
    _login(client, "admin@aivontech.com", "AdminPass!123")
    listing = client.get("/api/v1/contact")
    assert listing.status_code == 200
    assert listing.json()["total"] == 1

    patch_res = client.patch(f"/api/v1/contact/{contact_id}", json={"status": "contacted"})
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "contacted"


def test_newsletter_subscribe_and_unsubscribe(client: TestClient, admin_user: User):
    sub = client.post("/api/v1/newsletter/subscribe", json={"email": "CTO@Enterprise.com"})
    assert sub.status_code == 201
    assert sub.json()["email"] == "cto@enterprise.com"
    assert sub.json()["is_active"] is True

    # Idempotent re-subscribe
    sub2 = client.post("/api/v1/newsletter/subscribe", json={"email": "cto@enterprise.com"})
    assert sub2.status_code == 201

    # Unsubscribe
    unsub = client.post("/api/v1/newsletter/unsubscribe", json={"email": "cto@enterprise.com"})
    assert unsub.status_code == 200

    # Admin verifies inactive
    _login(client, "admin@aivontech.com", "AdminPass!123")
    active_list = client.get("/api/v1/newsletter?active_only=true")
    assert active_list.status_code == 200
    assert active_list.json()["total"] == 0


def test_careers_jobs_and_application_upload(client: TestClient, admin_user: User):
    jobs_res = client.get("/api/v1/careers/jobs")
    assert jobs_res.status_code == 200
    jobs_data = jobs_res.json()
    assert jobs_data["total"] == 5
    job_id = jobs_data["items"][0]["id"]

    # Reject non-PDF/DOCX extension
    bad_file = client.post(
        "/api/v1/careers/applications",
        data={
            "job_id": job_id,
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
        },
        files={"resume": ("exploit.sh", b"#!/bin/sh\necho hi", "text/plain")},
    )
    assert bad_file.status_code == 400

    # Reject fake PDF magic bytes
    fake_pdf = client.post(
        "/api/v1/careers/applications",
        data={
            "job_id": job_id,
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
        },
        files={"resume": ("resume.pdf", b"not-actually-a-pdf", "application/pdf")},
    )
    assert fake_pdf.status_code == 400

    # Accept valid PDF
    valid_pdf = client.post(
        "/api/v1/careers/applications",
        data={
            "job_id": job_id,
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
            "portfolio_url": "https://linkedin.com/in/johndoe",
            "cover_letter": "Excited to build LLM infrastructure.",
        },
        files={"resume": ("john_doe_cv.pdf", b"%PDF-1.4\n%Mock resume payload\n", "application/pdf")},
    )
    assert valid_pdf.status_code == 201
    app_id = valid_pdf.json()["id"]
    assert valid_pdf.json()["resume_filename"] == "john_doe_cv.pdf"

    # Admin can view application, update status, and download resume
    _login(client, "admin@aivontech.com", "AdminPass!123")
    apps_list = client.get("/api/v1/careers/applications")
    assert apps_list.status_code == 200
    assert apps_list.json()["total"] == 1

    resume_res = client.get(f"/api/v1/careers/applications/{app_id}/resume")
    assert resume_res.status_code == 200
    assert resume_res.content.startswith(b"%PDF-1.4")


def test_chat_sentinel_session_and_messages(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    # 1. Real company RAG retrieval (pricing + live DB job posting + sources)
    r1 = client.post("/api/v1/chat/messages", json={"message": "What is your pricing?"})
    assert r1.status_code == 200
    data1 = r1.json()
    session_id = data1["session_id"]
    assert "$4,500" in data1["reply"]["text"] or "pricing" in data1["reply"]["text"].lower()
    assert any(s["path"] == "/pricing" for s in data1["sources"])

    # Live DB careers query via RAG
    r_jobs = client.post(
        "/api/v1/chat/messages",
        json={"session_id": session_id, "message": "What open Lead AI Engineer roles are hiring?"},
    )
    assert r_jobs.status_code == 200
    assert "lead ai engineer" in r_jobs.json()["reply"]["text"].lower()
    assert any(s["path"] == "/careers" for s in r_jobs.json()["sources"])

    r2 = client.post(
        "/api/v1/chat/messages",
        json={"session_id": session_id, "message": "Tell me about security"},
    )
    assert r2.status_code == 200
    assert r2.json()["session_id"] == session_id
    assert "zero-trust" in r2.json()["reply"]["text"].lower()

    history = client.get(f"/api/v1/chat/sessions/{session_id}")
    assert history.status_code == 200
    assert len(history.json()["messages"]) == 6

    # 2. OpenAI Agents SDK Runner path (mocked Runner.run with OPENAI_API_KEY set)
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-mock-key")
    get_settings.cache_clear()

    async def fake_runner_run(agent, input: str):
        assert agent.name == "AIvontech Sentinel"
        assert len(agent.tools) == 3
        return SimpleNamespace(final_output="AIvontech Sentinel SDK response grounded in /pricing.")

    monkeypatch.setattr("app.services.chat_service.Runner.run", fake_runner_run)
    monkeypatch.setattr("app.services.rag_service._fetch_embeddings", lambda texts: _none_async())

    r_sdk = client.post("/api/v1/chat/messages", json={"message": "Who is the CEO?"})
    assert r_sdk.status_code == 200
    assert "AIvontech Sentinel SDK response" in r_sdk.json()["reply"]["text"]

    # 3. Groq API key (GROKAI_API_KEY) uses OpenAIChatCompletionsModel with api.groq.com
    monkeypatch.setenv("OPENAI_API_KEY", "")
    monkeypatch.setenv("GROKAI_API_KEY", "gsk_mock_groq_key_123456")
    monkeypatch.setenv("OPENAI_MODEL", "openai/gpt-oss-120b")
    get_settings.cache_clear()

    async def fake_groq_run(agent, input: str):
        assert getattr(agent.model, "model", None) == "openai/gpt-oss-120b"
        assert "groq.com" in str(agent.model._client.base_url)
        return SimpleNamespace(final_output="Groq Sentinel response grounded in /about.")

    monkeypatch.setattr("app.services.chat_service.Runner.run", fake_groq_run)
    r_groq = client.post("/api/v1/chat/messages", json={"message": "What does AIvontech build?"})
    assert r_groq.status_code == 200
    assert "Groq Sentinel response" in r_groq.json()["reply"]["text"]
    get_settings.cache_clear()


async def _none_async():
    return None
