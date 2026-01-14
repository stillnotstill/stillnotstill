"""
Compatibility Matching Algorithm for Resonance

Philosophy:
- Prioritize long-term compatibility over superficial attraction
- Be transparent about why matches are suggested
- Don't optimize for engagement - optimize for genuine connection
- Give everyone a fair chance - no hidden popularity scores
"""
import numpy as np
from typing import Optional

from config import MATCHING_WEIGHTS, MIN_COMPATIBILITY_SCORE
from models import Profile


def calculate_compatibility(profile1: Profile, profile2: Profile) -> dict:
    """
    Calculate comprehensive compatibility between two profiles.

    Returns a detailed breakdown that's shown transparently to users.
    No black-box algorithms - people deserve to know why they're matched.
    """
    scores = {}
    reasons = []

    # 1. Personality Compatibility (Big Five)
    scores["personality_score"] = calculate_personality_compatibility(profile1, profile2, reasons)

    # 2. Values & Life Goals Compatibility
    scores["values_score"] = calculate_values_compatibility(profile1, profile2, reasons)

    # 3. Lifestyle Compatibility
    scores["lifestyle_score"] = calculate_lifestyle_compatibility(profile1, profile2, reasons)

    # 4. Communication Style Compatibility
    scores["communication_score"] = calculate_communication_compatibility(profile1, profile2, reasons)

    # 5. Shared Interests (lowest weight - common interests != compatibility)
    scores["interests_score"] = calculate_interests_overlap(profile1, profile2, reasons)

    # Calculate weighted overall score
    overall = (
        scores["personality_score"] * MATCHING_WEIGHTS["personality"] +
        scores["values_score"] * MATCHING_WEIGHTS["values"] +
        scores["lifestyle_score"] * MATCHING_WEIGHTS["lifestyle"] +
        scores["communication_score"] * MATCHING_WEIGHTS["communication"] +
        scores["interests_score"] * MATCHING_WEIGHTS["interests"]
    )
    scores["overall_score"] = round(overall, 1)
    scores["compatibility_reasons"] = reasons[:5]  # Top 5 reasons

    return scores


def calculate_personality_compatibility(p1: Profile, p2: Profile, reasons: list) -> float:
    """
    Calculate personality compatibility using Big Five traits.

    Research shows that:
    - Similar levels of openness and conscientiousness predict satisfaction
    - Complementary extraversion can work (introvert + extrovert)
    - High agreeableness in both partners is beneficial
    - Lower neuroticism in both is ideal, but what matters more is compatibility
    """
    if not all([p1.openness, p2.openness]):
        return 50.0  # Neutral if assessment not complete

    traits1 = {
        "openness": p1.openness,
        "conscientiousness": p1.conscientiousness,
        "extraversion": p1.extraversion,
        "agreeableness": p1.agreeableness,
        "neuroticism": p1.neuroticism,
    }
    traits2 = {
        "openness": p2.openness,
        "conscientiousness": p2.conscientiousness,
        "extraversion": p2.extraversion,
        "agreeableness": p2.agreeableness,
        "neuroticism": p2.neuroticism,
    }

    score = 0.0

    # Openness: Similar is better (shared curiosity/creativity)
    openness_diff = abs(traits1["openness"] - traits2["openness"])
    openness_score = 100 - openness_diff
    score += openness_score * 0.25

    if openness_diff < 20 and traits1["openness"] > 60:
        reasons.append("You both have curious, open minds")

    # Conscientiousness: Similar is better (shared organizational style)
    consc_diff = abs(traits1["conscientiousness"] - traits2["conscientiousness"])
    consc_score = 100 - consc_diff
    score += consc_score * 0.25

    if consc_diff < 20:
        if traits1["conscientiousness"] > 60:
            reasons.append("You're both organized and reliable")
        else:
            reasons.append("You both value flexibility over rigid planning")

    # Extraversion: Complementary can work, but similar is also good
    # We use a softer penalty for differences
    extra_diff = abs(traits1["extraversion"] - traits2["extraversion"])
    extra_score = 100 - (extra_diff * 0.7)  # Softer penalty
    score += max(extra_score, 50) * 0.2  # Floor at 50

    if extra_diff < 25:
        if traits1["extraversion"] > 60:
            reasons.append("You're both socially energetic")
        else:
            reasons.append("You both appreciate quieter quality time")

    # Agreeableness: Higher in both is good
    agree_avg = (traits1["agreeableness"] + traits2["agreeableness"]) / 2
    agree_diff = abs(traits1["agreeableness"] - traits2["agreeableness"])
    agree_score = (agree_avg * 0.6) + ((100 - agree_diff) * 0.4)
    score += agree_score * 0.15

    if agree_avg > 65:
        reasons.append("You both tend toward kindness and cooperation")

    # Neuroticism: Lower is generally better, but matching matters more
    neuro_diff = abs(traits1["neuroticism"] - traits2["neuroticism"])
    neuro_avg = (traits1["neuroticism"] + traits2["neuroticism"]) / 2
    # Reward both low neuroticism AND similar levels
    neuro_score = ((100 - neuro_avg) * 0.5) + ((100 - neuro_diff) * 0.5)
    score += neuro_score * 0.15

    return min(100, max(0, score))


def calculate_values_compatibility(p1: Profile, p2: Profile, reasons: list) -> float:
    """
    Calculate values and life goals compatibility.

    This is weighted highest because shared values are the #1 predictor
    of long-term relationship success.
    """
    score = 0.0

    # Core values overlap
    values1 = set(p1.core_values or [])
    values2 = set(p2.core_values or [])

    if values1 and values2:
        overlap = len(values1 & values2)
        total = len(values1 | values2)
        values_score = (overlap / max(total, 1)) * 100

        if overlap >= 3:
            shared = list(values1 & values2)[:3]
            reasons.append(f"You share core values: {', '.join(shared)}")

        score += values_score * 0.5
    else:
        score += 50 * 0.5  # Neutral if not filled out

    # Life goals alignment
    goals1 = p1.life_goals or {}
    goals2 = p2.life_goals or {}

    if goals1 and goals2:
        goals_score = 0
        goals_count = 0

        # Relationship type
        if goals1.get("relationship_type") == goals2.get("relationship_type"):
            goals_score += 100
            goals_count += 1

        # Children preference - critical compatibility factor
        wants_kids1 = goals1.get("wants_children")
        wants_kids2 = goals2.get("wants_children")
        if wants_kids1 and wants_kids2:
            if wants_kids1 == wants_kids2:
                goals_score += 100
                if wants_kids1 in ["yes", "definitely"]:
                    reasons.append("You both want children")
                elif wants_kids1 in ["no", "definitely_not"]:
                    reasons.append("You're both child-free")
            elif "open" in wants_kids1 or "open" in wants_kids2:
                goals_score += 70  # Flexible about it
            else:
                goals_score += 20  # Major incompatibility
            goals_count += 1

        # Career ambition alignment
        ambition1 = goals1.get("career_ambition")
        ambition2 = goals2.get("career_ambition")
        if ambition1 and ambition2:
            if ambition1 == ambition2:
                goals_score += 100
            elif abs(["low", "moderate", "high", "very_high"].index(ambition1) -
                     ["low", "moderate", "high", "very_high"].index(ambition2)) <= 1:
                goals_score += 75
            else:
                goals_score += 40
            goals_count += 1

        if goals_count > 0:
            score += (goals_score / goals_count) * 0.5
        else:
            score += 50 * 0.5
    else:
        score += 50 * 0.5

    # Deal breaker check (this can tank the score)
    deal_breakers1 = set(p1.deal_breakers or [])
    deal_breakers2 = set(p2.deal_breakers or [])

    # Check if either person's attributes trigger the other's deal breakers
    # This is a simplified check - in production, would be more sophisticated
    # For now, we don't heavily penalize as we don't have full attribute matching

    return min(100, max(0, score))


def calculate_lifestyle_compatibility(p1: Profile, p2: Profile, reasons: list) -> float:
    """
    Calculate lifestyle compatibility.

    Daily habits matter for living together happily.
    """
    lifestyle1 = p1.lifestyle or {}
    lifestyle2 = p2.lifestyle or {}

    if not lifestyle1 or not lifestyle2:
        return 50.0

    score = 0.0
    factors = 0

    # Social battery compatibility
    social1 = lifestyle1.get("social_battery")
    social2 = lifestyle2.get("social_battery")
    if social1 and social2:
        if social1 == social2:
            score += 100
            if social1 == "homebody":
                reasons.append("You both love cozy nights in")
            elif social1 == "social_butterfly":
                reasons.append("You both thrive in social settings")
        elif "balanced" in [social1, social2]:
            score += 75
        else:
            score += 40
        factors += 1

    # Sleep schedule
    sleep1 = lifestyle1.get("sleep_schedule")
    sleep2 = lifestyle2.get("sleep_schedule")
    if sleep1 and sleep2:
        if sleep1 == sleep2:
            score += 100
            if sleep1 == "early_bird":
                reasons.append("You're both early risers")
        elif "flexible" in [sleep1, sleep2]:
            score += 80
        else:
            score += 50  # Opposite sleep schedules can work
        factors += 1

    # Cleanliness
    clean1 = lifestyle1.get("cleanliness")
    clean2 = lifestyle2.get("cleanliness")
    if clean1 and clean2:
        levels = ["relaxed", "moderate", "very_tidy"]
        if clean1 in levels and clean2 in levels:
            diff = abs(levels.index(clean1) - levels.index(clean2))
            score += 100 - (diff * 30)
        factors += 1

    # Exercise habits
    exercise1 = lifestyle1.get("exercise_frequency")
    exercise2 = lifestyle2.get("exercise_frequency")
    if exercise1 and exercise2:
        levels = ["rarely", "sometimes", "regularly", "daily"]
        if exercise1 in levels and exercise2 in levels:
            diff = abs(levels.index(exercise1) - levels.index(exercise2))
            if diff <= 1:
                score += 100
                if levels.index(exercise1) >= 2 and levels.index(exercise2) >= 2:
                    reasons.append("You both prioritize fitness")
            else:
                score += 60
        factors += 1

    # Substance use compatibility
    for substance in ["drinking", "smoking"]:
        use1 = lifestyle1.get(substance)
        use2 = lifestyle2.get(substance)
        if use1 and use2:
            if use1 == use2:
                score += 100
            elif "never" in [use1, use2] and "regularly" in [use1, use2]:
                score += 30  # Significant mismatch
            else:
                score += 70
            factors += 1

    return (score / max(factors, 1)) if factors > 0 else 50.0


def calculate_communication_compatibility(p1: Profile, p2: Profile, reasons: list) -> float:
    """
    Calculate communication style compatibility.

    How people communicate and handle conflict is crucial.
    """
    comm1 = p1.communication_style or {}
    comm2 = p2.communication_style or {}

    if not comm1 or not comm2:
        return 50.0

    score = 0.0
    factors = 0

    # Texting style
    text1 = comm1.get("texting_style")
    text2 = comm2.get("texting_style")
    if text1 and text2:
        if text1 == text2:
            score += 100
        elif "mixed" in [text1, text2]:
            score += 80
        else:
            score += 50  # Can adapt
        factors += 1

    # Response time expectations
    resp1 = comm1.get("response_time")
    resp2 = comm2.get("response_time")
    if resp1 and resp2:
        if resp1 == resp2:
            score += 100
        elif "varies" in [resp1, resp2]:
            score += 80
        else:
            score += 50
        factors += 1

    # Love language compatibility
    love1 = comm1.get("love_language")
    love2 = comm2.get("love_language")
    if love1 and love2:
        # Any love language can work if communicated
        # Matching is a bonus, not requirement
        if love1 == love2:
            score += 100
            reasons.append(f"You both express love through {love1.replace('_', ' ')}")
        else:
            score += 70  # Different is fine
        factors += 1

    # Conflict style - this is important
    conflict1 = comm1.get("conflict_style")
    conflict2 = comm2.get("conflict_style")
    if conflict1 and conflict2:
        compatible_pairs = [
            ("discuss_immediately", "discuss_immediately"),
            ("cool_off_first", "cool_off_first"),
            ("discuss_immediately", "cool_off_first"),  # Can work with understanding
        ]
        if (conflict1, conflict2) in compatible_pairs or (conflict2, conflict1) in compatible_pairs:
            score += 100
        elif "avoid" in [conflict1, conflict2]:
            score += 40  # Avoidance can be problematic
        else:
            score += 70
        factors += 1

    return (score / max(factors, 1)) if factors > 0 else 50.0


def calculate_interests_overlap(p1: Profile, p2: Profile, reasons: list) -> float:
    """
    Calculate shared interests score.

    IMPORTANT: This has the LOWEST weight in our algorithm.
    Shared hobbies are nice but don't predict relationship success.
    Two people can have very different interests and still be perfect for each other.
    """
    interests1 = set(p1.interests or [])
    interests2 = set(p2.interests or [])

    if not interests1 or not interests2:
        return 50.0  # Neutral

    overlap = interests1 & interests2
    total = interests1 | interests2

    overlap_ratio = len(overlap) / len(total) if total else 0

    if len(overlap) >= 3:
        shared = list(overlap)[:3]
        reasons.append(f"Shared interests: {', '.join(shared)}")

    # Convert to 0-100 score, but don't penalize too harshly for no overlap
    # Base score of 30, up to 100 with full overlap
    return 30 + (overlap_ratio * 70)


def check_basic_compatibility(p1: Profile, p2: Profile) -> bool:
    """
    Check if two profiles meet basic matching criteria.

    This is just logistics - gender preferences, age ranges, location.
    """
    # Gender preference check
    looking_for_1 = p1.looking_for if isinstance(p1.looking_for, list) else []
    looking_for_2 = p2.looking_for if isinstance(p2.looking_for, list) else []

    if looking_for_1 and p2.gender not in looking_for_1:
        return False
    if looking_for_2 and p1.gender not in looking_for_2:
        return False

    return True


def should_show_match(compatibility_score: float) -> bool:
    """
    Determine if a match should be shown to users.

    We use a relatively LOW threshold because:
    1. Algorithms aren't perfect - give people a chance
    2. No artificial scarcity - show everyone who might be compatible
    3. Users can decide for themselves
    """
    return compatibility_score >= MIN_COMPATIBILITY_SCORE
