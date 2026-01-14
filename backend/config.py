"""Application configuration."""
import os
from datetime import timedelta

# Security
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE = timedelta(days=30)

# Database
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./resonance.db")

# Matching algorithm weights - tuned for genuine compatibility
MATCHING_WEIGHTS = {
    "personality": 0.25,      # Big Five personality traits
    "values": 0.30,           # Core values and life goals
    "lifestyle": 0.20,        # Daily habits and preferences
    "communication": 0.15,    # How they prefer to connect
    "interests": 0.10,        # Shared hobbies (least weight - common interests != compatibility)
}

# Minimum compatibility score to show as a match (0-100)
# Lower threshold = more matches shown, we believe in giving people chances
MIN_COMPATIBILITY_SCORE = 40
