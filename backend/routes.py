"""API routes for Resonance dating app."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from database import get_db
from models import User, Profile, Match, Message, Interaction
from schemas import (
    UserCreate, UserLogin, Token, UserResponse,
    ProfileCreate, ProfileUpdate, ProfileResponse,
    MatchResponse, MatchAction, CompatibilityBreakdown,
    MessageCreate, MessageResponse, ConversationResponse,
    PersonalityAssessment, ValuesAssessment, LifestylePreferences,
    CommunicationPreferences,
)
from auth import hash_password, verify_password, create_access_token, get_current_user
from matching import calculate_compatibility, check_basic_compatibility, should_show_match

router = APIRouter()


# ============ Auth Routes ============

@router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new user account."""
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Create user
    user = User(
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
    )
    db.add(user)
    await db.flush()

    return Token(access_token=create_access_token(user.id))


@router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    """Login with email and password."""
    result = await db.execute(select(User).where(User.email == credentials.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    return Token(access_token=create_access_token(user.id))


@router.get("/auth/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user info."""
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()

    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        has_profile=profile is not None,
        profile_complete=profile.is_complete if profile else False,
    )


# ============ Profile Routes ============

@router.post("/profile", response_model=ProfileResponse)
async def create_profile(
    profile_data: ProfileCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new profile."""
    # Check if profile already exists
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile already exists. Use PATCH to update.",
        )

    profile = Profile(
        user_id=current_user.id,
        display_name=profile_data.display_name,
        age=profile_data.age,
        gender=profile_data.gender,
        looking_for=profile_data.looking_for,
        location=profile_data.location,
        bio=profile_data.bio,
    )
    db.add(profile)
    await db.flush()

    return profile_to_response(profile)


@router.get("/profile", response_model=ProfileResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user's profile."""
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found. Create one first.",
        )

    return profile_to_response(profile)


@router.patch("/profile", response_model=ProfileResponse)
async def update_profile(
    updates: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update profile with new information."""
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()

    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    # Update basic fields
    for field in ["display_name", "age", "gender", "looking_for", "location", "bio"]:
        value = getattr(updates, field, None)
        if value is not None:
            setattr(profile, field, value)

    # Update personality assessment
    if updates.personality:
        profile.openness = updates.personality.openness
        profile.conscientiousness = updates.personality.conscientiousness
        profile.extraversion = updates.personality.extraversion
        profile.agreeableness = updates.personality.agreeableness
        profile.neuroticism = updates.personality.neuroticism

    # Update values
    if updates.values:
        profile.core_values = updates.values.core_values
        profile.life_goals = updates.values.life_goals
        profile.deal_breakers = updates.values.deal_breakers

    # Update lifestyle
    if updates.lifestyle:
        profile.lifestyle = updates.lifestyle.model_dump()

    # Update communication
    if updates.communication:
        profile.communication_style = updates.communication.model_dump()

    # Update interests
    if updates.interests is not None:
        profile.interests = updates.interests

    # Update prompts
    if updates.prompts is not None:
        profile.prompts = [p.model_dump() for p in updates.prompts]

    # Check if profile is complete
    profile.is_complete = check_profile_complete(profile)

    await db.flush()
    return profile_to_response(profile)


@router.get("/profile/{user_id}", response_model=ProfileResponse)
async def get_user_profile(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get another user's profile (only if matched)."""
    # Check if users are matched
    result = await db.execute(
        select(Match).where(
            and_(
                or_(
                    and_(Match.user1_id == current_user.id, Match.user2_id == user_id),
                    and_(Match.user1_id == user_id, Match.user2_id == current_user.id),
                ),
                Match.is_mutual == True,
            )
        )
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view profiles of mutual matches",
        )

    result = await db.execute(select(Profile).where(Profile.user_id == user_id))
    profile = result.scalar_one_or_none()

    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")

    return profile_to_response(profile)


# ============ Matching Routes ============

@router.get("/discover", response_model=list[MatchResponse])
async def discover_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Discover potential matches.

    Philosophy: Show ALL compatible matches, sorted by compatibility.
    No artificial scarcity, no hiding matches to increase engagement.
    """
    # Get current user's profile
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    my_profile = result.scalar_one_or_none()

    if not my_profile:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Create a profile first",
        )

    # Get users we've already interacted with
    result = await db.execute(
        select(Interaction.target_user_id).where(
            and_(
                Interaction.user_id == current_user.id,
                Interaction.action.in_(["like", "pass"]),
            )
        )
    )
    interacted_ids = {row[0] for row in result.fetchall()}

    # Get all other profiles
    result = await db.execute(
        select(Profile).where(
            and_(
                Profile.user_id != current_user.id,
                Profile.is_complete == True,
                ~Profile.user_id.in_(interacted_ids) if interacted_ids else True,
            )
        )
    )
    profiles = result.scalars().all()

    # Calculate compatibility for each profile
    matches = []
    for profile in profiles:
        # Check basic compatibility (gender preferences, etc.)
        if not check_basic_compatibility(my_profile, profile):
            continue

        # Calculate detailed compatibility
        compatibility = calculate_compatibility(my_profile, profile)

        if should_show_match(compatibility["overall_score"]):
            matches.append({
                "profile": profile,
                "compatibility": compatibility,
            })

    # Sort by compatibility score (highest first)
    matches.sort(key=lambda x: x["compatibility"]["overall_score"], reverse=True)

    return [
        MatchResponse(
            profile=profile_to_response(m["profile"]),
            compatibility=CompatibilityBreakdown(**m["compatibility"]),
            is_mutual=False,
        )
        for m in matches
    ]


@router.post("/discover/action")
async def match_action(
    action: MatchAction,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Express interest (or pass) on a potential match.

    If mutual interest, both users can now message each other.
    """
    # Record the interaction
    interaction = Interaction(
        user_id=current_user.id,
        target_user_id=action.target_user_id,
        action="like" if action.interested else "pass",
    )
    db.add(interaction)

    if action.interested:
        # Check if match already exists
        result = await db.execute(
            select(Match).where(
                or_(
                    and_(Match.user1_id == current_user.id, Match.user2_id == action.target_user_id),
                    and_(Match.user1_id == action.target_user_id, Match.user2_id == current_user.id),
                )
            )
        )
        existing_match = result.scalar_one_or_none()

        if existing_match:
            # Update existing match
            if existing_match.user1_id == current_user.id:
                existing_match.user1_interested = True
            else:
                existing_match.user2_interested = True

            # Check if mutual
            if existing_match.user1_interested and existing_match.user2_interested:
                existing_match.is_mutual = True
                return {"status": "mutual_match", "message": "It's a match! You can now message each other."}
        else:
            # Get profiles to calculate compatibility
            result = await db.execute(
                select(Profile).where(Profile.user_id == current_user.id)
            )
            my_profile = result.scalar_one()

            result = await db.execute(
                select(Profile).where(Profile.user_id == action.target_user_id)
            )
            their_profile = result.scalar_one_or_none()

            if not their_profile:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

            compatibility = calculate_compatibility(my_profile, their_profile)

            # Create new match
            match = Match(
                user1_id=current_user.id,
                user2_id=action.target_user_id,
                user1_interested=True,
                overall_score=compatibility["overall_score"],
                personality_score=compatibility["personality_score"],
                values_score=compatibility["values_score"],
                lifestyle_score=compatibility["lifestyle_score"],
                communication_score=compatibility["communication_score"],
                interests_score=compatibility["interests_score"],
                compatibility_reasons=compatibility["compatibility_reasons"],
            )
            db.add(match)

        return {"status": "interest_recorded", "message": "Interest recorded. We'll let you know if they're interested too!"}

    return {"status": "passed", "message": "Got it. We won't show this profile again."}


@router.get("/matches", response_model=list[MatchResponse])
async def get_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get all mutual matches."""
    result = await db.execute(
        select(Match).where(
            and_(
                or_(
                    Match.user1_id == current_user.id,
                    Match.user2_id == current_user.id,
                ),
                Match.is_mutual == True,
            )
        )
    )
    matches = result.scalars().all()

    responses = []
    for match in matches:
        # Get the other user's profile
        other_user_id = match.user2_id if match.user1_id == current_user.id else match.user1_id
        result = await db.execute(
            select(Profile).where(Profile.user_id == other_user_id)
        )
        profile = result.scalar_one_or_none()

        if profile:
            responses.append(
                MatchResponse(
                    profile=profile_to_response(profile),
                    compatibility=CompatibilityBreakdown(
                        overall_score=match.overall_score,
                        personality_score=match.personality_score,
                        values_score=match.values_score,
                        lifestyle_score=match.lifestyle_score,
                        communication_score=match.communication_score,
                        interests_score=match.interests_score,
                        compatibility_reasons=match.compatibility_reasons or [],
                    ),
                    is_mutual=True,
                )
            )

    return responses


# ============ Messaging Routes ============

@router.post("/messages", response_model=MessageResponse)
async def send_message(
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Send a message to a mutual match."""
    # Verify mutual match exists
    result = await db.execute(
        select(Match).where(
            and_(
                or_(
                    and_(Match.user1_id == current_user.id, Match.user2_id == message_data.recipient_id),
                    and_(Match.user1_id == message_data.recipient_id, Match.user2_id == current_user.id),
                ),
                Match.is_mutual == True,
            )
        )
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only message mutual matches",
        )

    message = Message(
        sender_id=current_user.id,
        recipient_id=message_data.recipient_id,
        content=message_data.content,
    )
    db.add(message)
    await db.flush()

    # Record interaction
    interaction = Interaction(
        user_id=current_user.id,
        target_user_id=message_data.recipient_id,
        action="message",
    )
    db.add(interaction)

    return MessageResponse.model_validate(message)


@router.get("/messages/{user_id}", response_model=ConversationResponse)
async def get_conversation(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get conversation with a specific user."""
    # Get other user's profile
    result = await db.execute(select(Profile).where(Profile.user_id == user_id))
    other_profile = result.scalar_one_or_none()

    if not other_profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Get messages
    result = await db.execute(
        select(Message).where(
            or_(
                and_(Message.sender_id == current_user.id, Message.recipient_id == user_id),
                and_(Message.sender_id == user_id, Message.recipient_id == current_user.id),
            )
        ).order_by(Message.created_at)
    )
    messages = result.scalars().all()

    # Count unread
    unread = sum(1 for m in messages if m.recipient_id == current_user.id and not m.is_read)

    # Mark as read
    for m in messages:
        if m.recipient_id == current_user.id and not m.is_read:
            m.is_read = True

    return ConversationResponse(
        other_user=profile_to_response(other_profile),
        messages=[MessageResponse.model_validate(m) for m in messages],
        unread_count=unread,
    )


@router.get("/conversations")
async def get_all_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get all conversations with unread counts."""
    # Get all mutual matches
    result = await db.execute(
        select(Match).where(
            and_(
                or_(
                    Match.user1_id == current_user.id,
                    Match.user2_id == current_user.id,
                ),
                Match.is_mutual == True,
            )
        )
    )
    matches = result.scalars().all()

    conversations = []
    for match in matches:
        other_user_id = match.user2_id if match.user1_id == current_user.id else match.user1_id

        # Get profile
        result = await db.execute(select(Profile).where(Profile.user_id == other_user_id))
        profile = result.scalar_one_or_none()

        if not profile:
            continue

        # Get last message and unread count
        result = await db.execute(
            select(Message).where(
                or_(
                    and_(Message.sender_id == current_user.id, Message.recipient_id == other_user_id),
                    and_(Message.sender_id == other_user_id, Message.recipient_id == current_user.id),
                )
            ).order_by(Message.created_at.desc())
        )
        messages = result.scalars().all()

        unread = sum(1 for m in messages if m.recipient_id == current_user.id and not m.is_read)
        last_message = messages[0] if messages else None

        conversations.append({
            "user": profile_to_response(profile),
            "last_message": MessageResponse.model_validate(last_message) if last_message else None,
            "unread_count": unread,
        })

    # Sort by last message time
    conversations.sort(
        key=lambda x: x["last_message"].created_at if x["last_message"] else None or "",
        reverse=True,
    )

    return conversations


# ============ Helper Functions ============

def profile_to_response(profile: Profile) -> ProfileResponse:
    """Convert Profile model to response schema."""
    return ProfileResponse(
        id=profile.id,
        display_name=profile.display_name,
        age=profile.age,
        gender=profile.gender,
        looking_for=profile.looking_for if isinstance(profile.looking_for, list) else [],
        location=profile.location,
        bio=profile.bio,
        is_complete=profile.is_complete,
        openness=profile.openness,
        conscientiousness=profile.conscientiousness,
        extraversion=profile.extraversion,
        agreeableness=profile.agreeableness,
        neuroticism=profile.neuroticism,
        attachment_style=profile.attachment_style,
        core_values=profile.core_values,
        life_goals=profile.life_goals,
        deal_breakers=profile.deal_breakers,
        lifestyle=profile.lifestyle,
        communication_style=profile.communication_style,
        interests=profile.interests,
        prompts=profile.prompts,
    )


def check_profile_complete(profile: Profile) -> bool:
    """Check if a profile has enough information for good matching."""
    required = [
        profile.display_name,
        profile.age,
        profile.gender,
        profile.looking_for,
        profile.bio,
        profile.openness is not None,  # Personality assessment done
        profile.core_values,  # Values assessment done
    ]
    return all(required)
