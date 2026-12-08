"""Retrieval-Augmented Generation (RAG) knowledge index and hybrid retriever for AIvontech."""

from dataclasses import dataclass
import logging
import math
import re
import time
from typing import Iterable

import httpx
from sqlmodel import Session, select

from app.core.config import get_settings
from app.models.careers import JobPosting

logger = logging.getLogger(__name__)

_TOKEN_RE = re.compile(r"[a-z0-9]+")
_STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "to", "of",
    "and", "or", "in", "on", "for", "with", "at", "by", "from", "as", "it",
    "this", "that", "what", "how", "who", "where", "when", "why", "can", "you",
    "we", "our", "your", "do", "does", "tell", "me", "about", "please", "i",
}


@dataclass(frozen=True)
class KnowledgeChunk:
    """Single searchable unit of verified AIvontech company information."""

    id: str
    category: str
    title: str
    path: str
    content: str
    keywords: tuple[str, ...] = ()


@dataclass(frozen=True)
class RetrievedChunk:
    """Ranked knowledge chunk returned by RAG retrieval."""

    chunk: KnowledgeChunk
    score: float


STATIC_COMPANY_CHUNKS: tuple[KnowledgeChunk, ...] = (
    KnowledgeChunk(
        id="company-overview",
        category="Company",
        title="About AIvontech",
        path="/about",
        keywords=("aivontech", "company", "mission", "vision", "depalpur", "okara", "pakistan", "remote", "contact"),
        content=(
            "AIvontech is an AI & software engineering studio headquartered in Depalpur, Okara, Punjab, Pakistan, "
            "serving clients worldwide remotely. Founded and led by CEO Hussnain Mulazam. "
            "Mission: help ambitious businesses automate workflows and launch reliable AI, web, mobile, and cloud-native SaaS software. "
            "Core values: Innovation, Quality, Integrity, and Direct Founder Collaboration. "
            "Delivery process: Discover, Design, Develop, Deploy, Scale—with full client source code ownership."
        ),
    ),
    KnowledgeChunk(
        id="leadership-team",
        category="Leadership",
        title="AIvontech Leadership — Hussnain Mulazam",
        path="/about",
        keywords=("ceo", "founder", "leadership", "team", "hussnain", "mulazam", "resume", "experience", "education", "skills"),
        content=(
            "AIvontech Founder & CEO: Hussnain Mulazam (hussnainmulazam@gmail.com | linkedin.com/in/hussnainmulazam). "
            "Backend Developer (Python, FastAPI, PostgreSQL, AI Systems) with 1+ years of experience building "
            "production REST APIs, JWT authentication, role-based access control, Dockerized services, CI/CD "
            "pipelines, and LLM/RAG pipelines. BSIT graduate (2026) from Government College University, Faisalabad "
            "and ICS from Superior College, Depalpur. Former Agentic AI Developer at FISTA Solutions (May-Sep 2025), "
            "Computer Science Lecturer at Chenab Group of Colleges (Aug 2025-Mar 2026, 50+ students), and Python & Web "
            "Instructor at Corvit Systems (Aug 2024-Jan 2025, 30+ students). Certifications include Oracle Cloud "
            "Infrastructure 2025 Certified AI Foundations Associate, IBM AI Foundations, and Google Cloud / IT "
            "Automation / Docker-Kubernetes CI/CD certificates."
        ),
    ),
    KnowledgeChunk(
        id="contact-info",
        category="Contact",
        title="Contact & Direct Channels",
        path="/contact",
        keywords=("contact", "email", "phone", "whatsapp", "address", "location", "depalpur", "okara", "quote", "call"),
        content=(
            "Contact AIvontech via /contact: "
            "Company Email: contact@aivontech.com | "
            "CEO Direct Email (Hussnain Mulazam): hussnainmulazam@gmail.com | "
            "Phone / WhatsApp: 03704570873 (+92 370 4570873) | "
            "Office Address: Depalpur, Okara, Punjab, Pakistan (serving clients globally). "
            "Inquiries receive a direct response within 24 hours with zero obligation. "
            "Services available: Mobile App Development, Web App Development, AI & Automation Solutions, "
            "Agentic AI Systems, IoT Solutions, SaaS Products, DevOps & Cloud Solutions, Custom Software Solutions, "
            "Cybersecurity & Data Protection, UI/UX Design, Digital Marketing, and Emerging Tech / R&D."
        ),
    ),
    KnowledgeChunk(
        id="pricing-tiers",
        category="Pricing",
        title="Engagement & Pricing Models",
        path="/pricing",
        keywords=("pricing", "price", "cost", "plan", "tier", "mvp", "growth", "retainer", "quote"),
        content=(
            "AIvontech structures engagements transparently around concrete deliverables (/pricing): "
            "1) MVP & Sprint Build (Custom fixed-milestone quote): UI/UX, PostgreSQL & auth APIs, staging previews, and full source code handoff; "
            "2) AI & Full-Stack Growth (Scoped by deliverables): Next.js + FastAPI architecture, OpenAI Agents SDK & RAG setup, HttpOnly RBAC auth, Docker/Neon DB, and E2E tests; "
            "3) Dedicated Partner (Monthly retainer): ongoing full-stack & AI sprints, security hygiene, SEO/performance tuning, and direct WhatsApp/email access with zero lock-in."
        ),
    ),
    KnowledgeChunk(
        id="service-agentic-ai",
        category="Services",
        title="Agentic AI Systems & AI Automation",
        path="/services/agentic-ai",
        keywords=("agentic", "agent", "agents", "llm", "rag", "automation", "workflow", "autonomous", "openai", "langchain"),
        content=(
            "AIvontech engineers Agentic AI Enterprise Solutions (/services/agentic-ai) and AI & Automation "
            "Solutions (/services/ai-automation). We deploy autonomous multi-agent workflows capable of reasoning, "
            "tool execution, enterprise RAG over private corporate vector databases, predictive analytics, and "
            "human-in-the-loop safety guardrails. Tech stack: Python, OpenAI, PyTorch, HuggingFace, LangChain, "
            "vector embeddings, and isolated VPC inference to prevent hallucinations and protect corporate IP."
        ),
    ),
    KnowledgeChunk(
        id="service-web-mobile-saas",
        category="Services",
        title="Web, Mobile & Cloud-Native SaaS Development",
        path="/services/web-app",
        keywords=("web", "mobile", "app", "saas", "nextjs", "react", "fastapi", "python", "multi-tenant", "stripe", "software"),
        content=(
            "AIvontech builds Custom AI Software Development and Cloud-Native AI SaaS Platforms across Web "
            "(/services/web-app), Mobile (/services/mobile-app), SaaS Products (/services/saas), Custom Software "
            "(/services/custom-software), and UI/UX Design (/services/ui-ux). Core stack: Next.js (App Router), "
            "React, React Native, TypeScript, Tailwind CSS, FastAPI, Python, Go, Rust, PostgreSQL/Neon, Redis, "
            "Stripe billing, and multi-tenant RBAC/OAuth authentication."
        ),
    ),
    KnowledgeChunk(
        id="service-cloud-iot-security",
        category="Services",
        title="DevOps, Cloud, IoT & Cybersecurity",
        path="/services/devops-cloud",
        keywords=("devops", "cloud", "aws", "gcp", "azure", "kubernetes", "docker", "iot", "cybersecurity", "zero-trust"),
        content=(
            "Infrastructure & Edge capabilities: DevOps & Cloud Solutions (/services/devops-cloud) with Kubernetes, "
            "Docker, Terraform, AWS/GCP/Azure, and Blue/Green zero-downtime migrations; Smart IoT Solutions "
            "(/services/iot) for edge computing, firmware, and Digital Twin dashboards; Cybersecurity & Data "
            "Protection (/services/cybersecurity) implementing Zero-Trust architecture, eBPF kernel security, "
            "SAST/DAST CI/CD pipelines, and AI threat sentinels; plus Emerging Tech & R&D (/services/emerging-tech) "
            "and Digital Marketing & Technical SEO (/services/digital-marketing)."
        ),
    ),
    KnowledgeChunk(
        id="security-compliance",
        category="Security",
        title="Security Practices & Data Protection",
        path="/security",
        keywords=("security", "privacy", "gdpr", "hipaa", "encryption", "tls", "argon2", "rbac", "oauth", "hallucination"),
        content=(
            "AIvontech builds applications with Zero-Trust access principles: Argon2 password hashing, "
            "short-lived JWT access tokens + rotating refresh tokens in HttpOnly cookies, TLS 1.3 transport security, "
            "role-based access control (RBAC), rate limiting, and audit-ready design aligned with GDPR and HIPAA. "
            "RAG grounding constrains AI responses to verified company context to avoid hallucinations."
        ),
    ),
    KnowledgeChunk(
        id="faq-engineering",
        category="FAQ",
        title="Architecture, Billing & Deployment FAQ",
        path="/faq",
        keywords=("faq", "microservice", "monolith", "migration", "billing", "stack", "nextjs", "fastapi", "python"),
        content=(
            "FAQ highlights (/faq): AIvontech builds scalable decoupled architectures with Next.js, TypeScript, "
            "Python FastAPI, PostgreSQL/Neon, and Docker. Compute and API accounts remain under the client's direct "
            "ownership with transparent milestone scoping and zero hidden markups."
        ),
    ),
)

_embedding_cache: dict[str, list[float]] = {}
_job_chunks_cache: tuple[float, list[KnowledgeChunk]] | None = None
_JOB_CACHE_TTL_SECONDS = 60.0


def invalidate_job_chunks_cache() -> None:
    """Invalidate cached live JobPosting chunks after admin updates."""
    global _job_chunks_cache
    _job_chunks_cache = None


def _tokenize(text: str) -> list[str]:
    return [
        tok
        for tok in _TOKEN_RE.findall(text.lower())
        if len(tok) > 1 and tok not in _STOPWORDS
    ]


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return dot / (norm_a * norm_b)


def _lexical_score(query_tokens: list[str], chunk: KnowledgeChunk) -> float:
    if not query_tokens:
        return 0.0
    title_tokens = set(_tokenize(chunk.title))
    keyword_tokens = set(chunk.keywords)
    body_tokens = _tokenize(chunk.content)
    if not body_tokens:
        return 0.0

    body_freq: dict[str, int] = {}
    for tok in body_tokens:
        body_freq[tok] = body_freq.get(tok, 0) + 1

    score = 0.0
    for q in query_tokens:
        tf = body_freq.get(q, 0)
        if tf > 0:
            score += 1.0 + math.log1p(tf)
        if q in title_tokens:
            score += 2.5
        if q in keyword_tokens:
            score += 3.0
    return score


def build_live_job_chunks(session: Session | None) -> list[KnowledgeChunk]:
    """Load active JobPosting records from Neon/SQLite as live RAG chunks (cached 60s)."""
    global _job_chunks_cache
    if session is None:
        return []

    now = time.monotonic()
    if _job_chunks_cache is not None and (now - _job_chunks_cache[0]) < _JOB_CACHE_TTL_SECONDS:
        return _job_chunks_cache[1]

    jobs = session.exec(
        select(JobPosting)
        .where(
            JobPosting.deleted_at.is_(None),
            JobPosting.is_active == True,  # noqa: E712
            JobPosting.status == "active",
        )
        .order_by(JobPosting.created_at.asc())
    ).all()
    if not jobs:
        _job_chunks_cache = (now, [])
        return []

    summary_lines = [
        f"- {j.title} ({j.department} | {j.location} | {j.employment_type}): {j.description}"
        for j in jobs
    ]
    chunks: list[KnowledgeChunk] = [
        KnowledgeChunk(
            id="careers-overview",
            category="Careers",
            title=f"Open Positions at AIvontech ({len(jobs)} active roles)",
            path="/careers",
            keywords=("career", "careers", "job", "jobs", "hiring", "open", "position", "apply", "remote", "intern"),
            content=(
                "AIvontech offers remote flexibility, competitive salary & equity, comprehensive health coverage, "
                "learning budget, flexible hours, and top-spec equipment. Hiring process: 01 Application Review -> "
                "02 Initial Screen -> 03 Technical Assessment -> 04 Final Interview & Offer. "
                f"Currently open positions ({len(jobs)}):\n" + "\n".join(summary_lines)
            ),
        )
    ]

    for job in jobs:
        reqs = "; ".join(job.requirements[:4])
        resps = "; ".join(job.responsibilities[:4])
        chunks.append(
            KnowledgeChunk(
                id=f"job-{job.id}",
                category="Careers",
                title=f"Career Role: {job.title}",
                path="/careers",
                keywords=tuple(_tokenize(f"{job.title} {job.department} {job.location} {job.employment_type}")),
                content=(
                    f"Role: {job.title} | Department: {job.department} | Location: {job.location} | "
                    f"Type: {job.employment_type}. Description: {job.description} "
                    f"Requirements: {reqs}. Responsibilities: {resps}. Apply via /careers."
                ),
            )
        )
    _job_chunks_cache = (now, chunks)
    return chunks


async def _fetch_embeddings(texts: list[str]) -> list[list[float]] | None:
    """Fetch OpenAI embeddings when a real OpenAI API key is configured."""
    settings = get_settings()
    if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY.startswith("gsk_"):
        return None

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                "https://api.openai.com/v1/embeddings",
                headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                json={
                    "model": settings.OPENAI_EMBEDDING_MODEL,
                    "input": texts,
                },
            )
            resp.raise_for_status()
            data = resp.json()["data"]
            data.sort(key=lambda item: item["index"])
            return [item["embedding"] for item in data]
    except Exception as exc:  # noqa: BLE001
        logger.warning("OpenAI embedding lookup skipped (using lexical RAG fallback): %s", exc)
        return None


async def retrieve_relevant_chunks(
    query: str,
    *,
    session: Session | None = None,
    top_k: int | None = None,
) -> list[RetrievedChunk]:
    """Retrieve the top-k most relevant company knowledge chunks using hybrid RAG."""
    settings = get_settings()
    limit = top_k or settings.RAG_TOP_K

    all_chunks: list[KnowledgeChunk] = list(STATIC_COMPANY_CHUNKS) + build_live_job_chunks(session)
    query_tokens = _tokenize(query)

    # Optional vector semantic boost when an OpenAI embedding key is present
    query_vec: list[float] | None = None
    if settings.OPENAI_API_KEY and not settings.OPENAI_API_KEY.startswith("gsk_"):
        missing_chunks = [c for c in all_chunks if c.id not in _embedding_cache]
        inputs = [query] + [f"{c.title}\n{c.content}" for c in missing_chunks]
        embeddings = await _fetch_embeddings(inputs)
        if embeddings:
            query_vec = embeddings[0]
            for chunk, vec in zip(missing_chunks, embeddings[1:]):
                _embedding_cache[chunk.id] = vec

    ranked: list[RetrievedChunk] = []
    for chunk in all_chunks:
        lex = _lexical_score(query_tokens, chunk)
        sem = 0.0
        if query_vec is not None and chunk.id in _embedding_cache:
            sem = max(0.0, _cosine_similarity(query_vec, _embedding_cache[chunk.id])) * 10.0
        total_score = lex + sem
        if total_score > 0:
            ranked.append(RetrievedChunk(chunk=chunk, score=total_score))

    ranked.sort(key=lambda item: item.score, reverse=True)
    if not ranked:
        # Always provide company overview + contact as grounded fallback context
        return [
            RetrievedChunk(chunk=STATIC_COMPANY_CHUNKS[0], score=0.1),
            RetrievedChunk(chunk=STATIC_COMPANY_CHUNKS[2], score=0.05),
        ]
    return ranked[:limit]


def format_chunks_for_prompt(results: Iterable[RetrievedChunk]) -> str:
    """Format retrieved chunks into structured context for the OpenAI Agent."""
    blocks = []
    for idx, item in enumerate(results, start=1):
        c = item.chunk
        blocks.append(f"[{idx}] {c.title} ({c.path})\n{c.content}")
    return "\n\n".join(blocks)
