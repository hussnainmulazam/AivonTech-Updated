"""AIvontech Sentinel RAG chatbot powered by the OpenAI Agents SDK (openai-agents)."""

import logging
import os

from agents import (
    Agent,
    OpenAIChatCompletionsModel,
    Runner,
    function_tool,
    set_tracing_disabled,
)
from openai import AsyncOpenAI
from sqlmodel import Session, select

from app.core.config import get_settings
from app.models.careers import JobPosting
from app.services.rag_service import (
    RetrievedChunk,
    format_chunks_for_prompt,
    retrieve_relevant_chunks,
)

logger = logging.getLogger(__name__)

_SENTINEL_INSTRUCTIONS = (
    "You are AIvontech Sentinel, the official AI enterprise architecture and client assistant for AIvontech. "
    "Always ground your answers in verified AIvontech data by calling your RAG tools "
    "(`search_company_knowledge`, `get_live_open_positions`, `get_pricing_and_contact`) before answering "
    "questions about services, pricing, leadership, security, careers, or contact details. "
    "Never invent prices, phone numbers, emails, client metrics, or job openings that are not returned by tools. "
    "Keep replies concise, clear, and helpful, and include relevant site paths like /contact, /pricing, "
    "/services/agentic-ai, /careers, or /security when helpful."
)


def _synthesize_grounded_fallback(user_message: str, retrieved: list[RetrievedChunk]) -> str:
    """Compose a concise, factual response directly from retrieved company RAG chunks."""
    lower = user_message.lower()
    if any(w in lower for w in ("hello", "hi", "hey", "greetings")) and len(lower.split()) <= 4:
        return (
            "Hello! I am the AIvontech Sentinel. Ask me about our Agentic AI Enterprise Solutions, "
            "Enterprise RAG, custom software development, pricing tiers (/pricing), security (/security), "
            "or open careers (/careers)."
        )

    top_chunks = retrieved[:2]
    snippets = [item.chunk.content for item in top_chunks]
    paths = ", ".join(dict.fromkeys(item.chunk.path for item in top_chunks))
    joined = " ".join(snippets)
    if len(joined) > 1200:
        joined = joined[:1197].rsplit(" ", 1)[0] + "..."
    return f"{joined}\n\nExplore more: {paths} — or reach our team at contact@aivontech.com."


async def generate_sentinel_reply(
    user_message: str,
    history: list[tuple[str, str]],
    *,
    session: Session | None = None,
) -> tuple[str, list[dict[str, str]]]:
    """Run the OpenAI Agents SDK RAG pipeline and return (reply_text, sources)."""
    settings = get_settings()
    retrieved = await retrieve_relevant_chunks(user_message, session=session)
    sources: list[dict[str, str]] = []
    seen_paths: set[str] = set()
    for item in retrieved:
        if item.chunk.path not in seen_paths:
            seen_paths.add(item.chunk.path)
            sources.append({"title": item.chunk.title, "path": item.chunk.path})

    llm_api_key = settings.effective_llm_api_key
    if not llm_api_key:
        return _synthesize_grounded_fallback(user_message, retrieved), sources

    base_url = settings.effective_llm_base_url
    if base_url:
        # Non-OpenAI providers (e.g., Groq) use Chat Completions and should not export traces to OpenAI
        set_tracing_disabled(True)
    else:
        os.environ.setdefault("OPENAI_API_KEY", llm_api_key)

    @function_tool
    async def search_company_knowledge(query: str) -> str:
        """Search AIvontech's verified company knowledge base (services, team, portfolio, FAQ, security)."""
        hits = await retrieve_relevant_chunks(query, session=session)
        for hit in hits:
            if hit.chunk.path not in seen_paths:
                seen_paths.add(hit.chunk.path)
                sources.append({"title": hit.chunk.title, "path": hit.chunk.path})
        return format_chunks_for_prompt(hits)

    @function_tool
    def get_live_open_positions(department: str | None = None) -> str:
        """Fetch active open career positions from the live AIvontech Neon PostgreSQL database."""
        if session is None:
            return "Open roles are listed at /careers."
        stmt = select(JobPosting).where(JobPosting.is_active == True)  # noqa: E712
        if department:
            stmt = stmt.where(JobPosting.department.ilike(f"%{department.strip()}%"))
        jobs = session.exec(stmt.order_by(JobPosting.created_at.asc())).all()
        if not jobs:
            return "No active openings matched that filter. Visit /careers to submit a general application."
        return "\n".join(
            f"- {j.title} ({j.department}, {j.location}, {j.employment_type}): {j.description}"
            for j in jobs
        )

    @function_tool
    def get_pricing_and_contact(topic: str = "all") -> str:
        """Return AIvontech's verified enterprise pricing tiers and contact channels."""
        _ = topic
        return (
            "Engagement Models (/pricing): MVP & Sprint Build (Custom fixed milestone), "
            "AI & Full-Stack Growth (Scoped by deliverables), Dedicated Partner (Monthly retainer). "
            "Contact (/contact): Company Email contact@aivontech.com | CEO Direct Email (Hussnain Mulazam): "
            "hussnainmulazam@gmail.com | Phone / WhatsApp: 03704570873 (+92 370 4570873) | "
            "Address: Depalpur, Okara, Pakistan (24-hour direct response)."
        )

    agent_model: str | OpenAIChatCompletionsModel = settings.OPENAI_MODEL
    llm_client: AsyncOpenAI | None = None
    if base_url:
        llm_client = AsyncOpenAI(api_key=llm_api_key, base_url=base_url, timeout=25.0)
        agent_model = OpenAIChatCompletionsModel(
            model=settings.OPENAI_MODEL,
            openai_client=llm_client,
        )

    sentinel_agent = Agent(
        name="AIvontech Sentinel",
        instructions=_SENTINEL_INSTRUCTIONS,
        model=agent_model,
        tools=[search_company_knowledge, get_live_open_positions, get_pricing_and_contact],
    )

    prefetched_context = format_chunks_for_prompt(retrieved)
    history_lines = "\n".join(
        f"{'Assistant' if role == 'bot' else 'User'}: {text}"
        for role, text in history[-8:]
    )
    agent_prompt = (
        f"Recent conversation:\n{history_lines}\n\n" if history_lines else ""
    ) + (
        f"Pre-retrieved company RAG context:\n{prefetched_context}\n\n"
        f"User question: {user_message}"
    )

    try:
        result = await Runner.run(sentinel_agent, input=agent_prompt)
        output_text = str(result.final_output or "").strip()
        if output_text:
            return output_text, sources
    except Exception as exc:  # noqa: BLE001
        logger.warning("OpenAI Agents SDK run failed; falling back to grounded RAG summary: %s", exc)
    finally:
        if llm_client is not None:
            await llm_client.close()

    return _synthesize_grounded_fallback(user_message, retrieved), sources
