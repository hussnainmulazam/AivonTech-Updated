"""AI Sentinel support chat request/response schemas."""

from datetime import datetime
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ChatMessageRequest(BaseModel):
    session_id: uuid.UUID | None = None
    message: str = Field(min_length=1, max_length=2000)

    @field_validator("message")
    @classmethod
    def strip_message(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty.")
        return cleaned


class ChatMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    session_id: uuid.UUID
    role: str
    text: str
    created_at: datetime


class ChatSource(BaseModel):
    title: str
    path: str


class ChatReplyResponse(BaseModel):
    session_id: uuid.UUID
    user_message: ChatMessageResponse
    reply: ChatMessageResponse
    sources: list[ChatSource] = Field(default_factory=list)


class ChatSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    messages: list[ChatMessageResponse]
