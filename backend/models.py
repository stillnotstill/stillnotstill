"""Database models for Resonance dating app."""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class User(Base):
    """User account - minimal data, privacy-focused."""
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Relationships
    profile: Mapped[Optional["Profile"]] = relationship(back_populates="user", uselist=False)
    sent_messages: Mapped[list["Message"]] = relationship(
        back_populates="sender", foreign_keys="Message.sender_id"
    )
    received_messages: Mapped[list["Message"]] = relationship(
        back_populates="recipient", foreign_keys="Message.recipient_id"
    )


class Profile(Base):
    """User profile with compatibility-focused attributes."""
    __tablename__ = "profiles"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True)

    # Basic info
    display_name: Mapped[str] = mapped_column(String(100))
    age: Mapped[int] = mapped_column(Integer)
    gender: Mapped[str] = mapped_column(String(50))
    looking_for: Mapped[str] = mapped_column(String(255))  # JSON array of genders
    location: Mapped[str] = mapped_column(String(100))
    bio: Mapped[str] = mapped_column(Text)

    # Profile completeness - we encourage thoughtful profiles
    is_complete: Mapped[bool] = mapped_column(Boolean, default=False)

    # Big Five Personality Traits (1-100 scale)
    # These are self-assessed through our questionnaire
    openness: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    conscientiousness: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    extraversion: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    agreeableness: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    neuroticism: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    # Attachment Style (assessed through questionnaire)
    # secure, anxious, avoidant, fearful-avoidant
    attachment_style: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    # Values (JSON array of top values from predefined list)
    core_values: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Life goals (JSON)
    life_goals: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Deal breakers (JSON array) - things that are absolute no-gos
    deal_breakers: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Lifestyle preferences
    lifestyle: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Communication preferences
    communication_style: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Interests (lower weight in matching - shared hobbies != compatibility)
    interests: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Prompts - thoughtful questions to showcase personality
    prompts: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="profile")


class Match(Base):
    """Matches between users - transparent compatibility scoring."""
    __tablename__ = "matches"

    id: Mapped[int] = mapped_column(primary_key=True)
    user1_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    user2_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)

    # Transparent compatibility breakdown
    overall_score: Mapped[float] = mapped_column(Float)
    personality_score: Mapped[float] = mapped_column(Float)
    values_score: Mapped[float] = mapped_column(Float)
    lifestyle_score: Mapped[float] = mapped_column(Float)
    communication_score: Mapped[float] = mapped_column(Float)
    interests_score: Mapped[float] = mapped_column(Float)

    # Why we think you'd be compatible (generated explanation)
    compatibility_reasons: Mapped[Optional[str]] = mapped_column(JSON, nullable=True)

    # Match status
    user1_interested: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    user2_interested: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    is_mutual: Mapped[bool] = mapped_column(Boolean, default=False)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Message(Base):
    """Messages between matched users."""
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    sender_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    recipient_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)

    content: Mapped[str] = mapped_column(Text)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    sender: Mapped["User"] = relationship(back_populates="sent_messages", foreign_keys=[sender_id])
    recipient: Mapped["User"] = relationship(back_populates="received_messages", foreign_keys=[recipient_id])


class Interaction(Base):
    """Track user interactions for improving matching (not for engagement hacking)."""
    __tablename__ = "interactions"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    target_user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)

    # Action types: view, like, pass, message, unmatch
    action: Mapped[str] = mapped_column(String(20))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
