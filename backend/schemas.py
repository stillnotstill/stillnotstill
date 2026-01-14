"""Pydantic schemas for request/response validation."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


# ============ Auth Schemas ============

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: int
    email: str
    has_profile: bool
    profile_complete: bool


# ============ Profile Schemas ============

class ProfileBase(BaseModel):
    display_name: str = Field(min_length=2, max_length=100)
    age: int = Field(ge=18, le=120)
    gender: str
    looking_for: list[str]
    location: str
    bio: str = Field(max_length=2000)


class PersonalityAssessment(BaseModel):
    """Big Five personality traits - self-assessed."""
    openness: int = Field(ge=1, le=100)
    conscientiousness: int = Field(ge=1, le=100)
    extraversion: int = Field(ge=1, le=100)
    agreeableness: int = Field(ge=1, le=100)
    neuroticism: int = Field(ge=1, le=100)


class ValuesAssessment(BaseModel):
    """Core values and life goals."""
    # Top 5 core values from: family, career, adventure, creativity, security,
    # spirituality, independence, community, health, learning, wealth, love, etc.
    core_values: list[str] = Field(min_length=3, max_length=7)

    # Life goals
    life_goals: dict = Field(
        description="Life goals including relationship_type, wants_children, career_ambition, etc."
    )

    # Absolute deal breakers
    deal_breakers: list[str] = Field(default_factory=list, max_length=10)


class LifestylePreferences(BaseModel):
    """Lifestyle and daily habits."""
    # Social preferences
    social_battery: str = Field(description="homebody, balanced, social_butterfly")
    ideal_weekend: str

    # Living preferences
    sleep_schedule: str  # early_bird, night_owl, flexible
    cleanliness: str  # relaxed, moderate, very_tidy
    pets: str  # has_pets, wants_pets, no_pets, allergic

    # Health & habits
    exercise_frequency: str  # rarely, sometimes, regularly, daily
    diet: str  # no_restrictions, vegetarian, vegan, other
    drinking: str  # never, socially, regularly
    smoking: str  # never, socially, regularly


class CommunicationPreferences(BaseModel):
    """How they prefer to communicate and connect."""
    texting_style: str  # frequent_short, occasional_long, mixed
    response_time: str  # quick_replies, thoughtful_delay, varies
    love_language: str  # words, acts, gifts, time, touch
    conflict_style: str  # discuss_immediately, cool_off_first, avoid


class ProfilePrompt(BaseModel):
    """Thoughtful prompts to showcase personality."""
    question: str
    answer: str = Field(max_length=500)


class ProfileCreate(ProfileBase):
    """Creating a new profile."""
    pass


class ProfileUpdate(BaseModel):
    """Updating profile - all fields optional."""
    display_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    looking_for: Optional[list[str]] = None
    location: Optional[str] = None
    bio: Optional[str] = None

    # Assessments
    personality: Optional[PersonalityAssessment] = None
    values: Optional[ValuesAssessment] = None
    lifestyle: Optional[LifestylePreferences] = None
    communication: Optional[CommunicationPreferences] = None
    interests: Optional[list[str]] = None
    prompts: Optional[list[ProfilePrompt]] = None


class ProfileResponse(ProfileBase):
    """Profile data returned to users."""
    id: int
    is_complete: bool

    # Personality
    openness: Optional[int] = None
    conscientiousness: Optional[int] = None
    extraversion: Optional[int] = None
    agreeableness: Optional[int] = None
    neuroticism: Optional[int] = None
    attachment_style: Optional[str] = None

    # Values and goals
    core_values: Optional[list[str]] = None
    life_goals: Optional[dict] = None
    deal_breakers: Optional[list[str]] = None

    # Lifestyle
    lifestyle: Optional[dict] = None
    communication_style: Optional[dict] = None
    interests: Optional[list[str]] = None
    prompts: Optional[list[dict]] = None

    class Config:
        from_attributes = True


# ============ Match Schemas ============

class CompatibilityBreakdown(BaseModel):
    """Transparent breakdown of why two people might be compatible."""
    overall_score: float = Field(ge=0, le=100)
    personality_score: float = Field(ge=0, le=100)
    values_score: float = Field(ge=0, le=100)
    lifestyle_score: float = Field(ge=0, le=100)
    communication_score: float = Field(ge=0, le=100)
    interests_score: float = Field(ge=0, le=100)

    # Human-readable reasons for compatibility
    compatibility_reasons: list[str]


class MatchResponse(BaseModel):
    """A potential match with their profile and compatibility info."""
    profile: ProfileResponse
    compatibility: CompatibilityBreakdown
    is_mutual: bool = False


class MatchAction(BaseModel):
    """User's action on a potential match."""
    target_user_id: int
    interested: bool


# ============ Message Schemas ============

class MessageCreate(BaseModel):
    recipient_id: int
    content: str = Field(min_length=1, max_length=5000)


class MessageResponse(BaseModel):
    id: int
    sender_id: int
    recipient_id: int
    content: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationResponse(BaseModel):
    """A conversation with another user."""
    other_user: ProfileResponse
    messages: list[MessageResponse]
    unread_count: int
