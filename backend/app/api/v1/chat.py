"""AI Sentinel support chat router."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlmodel import Session, select

from app.core.deps import get_optional_user
from app.core.rate_limit import limiter
from app.db.session import get_session
from app.models.chat import ChatMessage, ChatSession
from app.models.user import User, utcnow
from app.schemas.chat import (
    ChatMessageRequest,
    ChatMessageResponse,
    ChatReplyResponse,
    ChatSessionResponse,
    ChatSource,
)
from app.services.chat_service import generate_sentinel_reply

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/messages", response_model=ChatReplyResponse)
@limiter.limit("30/minute")
async def send_chat_message(
    request: Request,
    payload: ChatMessageRequest,
    session: Session = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
) -> ChatReplyResponse:
    """Persist a user chat message and return the AI Sentinel reply."""
    chat_session: ChatSession | None = None
    if payload.session_id is not None:
        chat_session = session.get(ChatSession, payload.session_id)

    if chat_session is None:
        chat_session = ChatSession(user_id=current_user.id if current_user else None)
        session.add(chat_session)
        session.flush()
    elif current_user and chat_session.user_id is None:
        chat_session.user_id = current_user.id
        chat_session.updated_at = utcnow()
        session.add(chat_session)

    prior_messages = session.exec(
        select(ChatMessage)
        .where(ChatMessage.session_id == chat_session.id)
        .order_by(ChatMessage.created_at.asc())
    ).all()
    history = [(msg.role, msg.text) for msg in prior_messages]

    user_msg = ChatMessage(session_id=chat_session.id, role="user", text=payload.message)
    session.add(user_msg)
    session.flush()

    reply_text, sources = await generate_sentinel_reply(
        payload.message,
        history,
        session=session,
    )
    bot_msg = ChatMessage(session_id=chat_session.id, role="bot", text=reply_text)
    session.add(bot_msg)
    chat_session.updated_at = utcnow()
    session.add(chat_session)
    session.commit()

    return ChatReplyResponse(
        session_id=chat_session.id,
        user_message=ChatMessageResponse.model_validate(user_msg),
        reply=ChatMessageResponse.model_validate(bot_msg),
        sources=[ChatSource(**s) for s in sources],
    )


@router.get("/sessions/{session_id}", response_model=ChatSessionResponse)
def get_chat_session(
    session_id: uuid.UUID,
    session: Session = Depends(get_session),
    current_user: User | None = Depends(get_optional_user),
) -> ChatSessionResponse:
    """Retrieve message history for a chat session."""
    chat_session = session.get(ChatSession, session_id)
    if not chat_session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chat session not found.")
    if chat_session.user_id and (not current_user or (current_user.id != chat_session.user_id and current_user.role != "admin")):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    msgs = session.exec(
        select(ChatMessage)
        .where(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at.asc())
    ).all()
    return ChatSessionResponse(
        id=chat_session.id,
        messages=[ChatMessageResponse.model_validate(m) for m in msgs],
    )
