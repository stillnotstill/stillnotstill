# Resonance - A Dating App That Actually Wants You to Find Love

A dating app built on a radical premise: **optimize for genuine compatibility, not engagement metrics.**

## Philosophy

Most dating apps make money when you *stay* on the app. We believe a dating app succeeds when you *leave* it - because you found someone.

### What Makes Resonance Different

1. **No Artificial Scarcity** - See ALL compatible matches, sorted by compatibility score. No hiding matches behind paywalls.

2. **Transparent Matching** - Know exactly why you're matched with someone. Our compatibility breakdown shows:
   - Values alignment (30% weight)
   - Personality compatibility (25% weight)
   - Lifestyle match (20% weight)
   - Communication style (15% weight)
   - Shared interests (10% weight - because common hobbies don't predict relationship success)

3. **No Dark Patterns** - No infinite scroll, no gamification, no addictive features. Just genuine connection.

4. **Privacy First** - Minimal data collection. We never sell your data.

## The Matching Algorithm

Our algorithm is based on relationship psychology research:

- **Big Five Personality Traits** - Similar openness and conscientiousness predict satisfaction
- **Values Alignment** - Shared core values are the #1 predictor of long-term success
- **Lifestyle Compatibility** - Daily habits matter for living together
- **Communication Styles** - Understanding how partners handle conflict and express love

We deliberately weight shared interests *lowest* because research shows they don't predict relationship success.

## Tech Stack

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy (async)
- SQLite (easily swappable to PostgreSQL)
- JWT authentication

### Frontend
- React 18
- TypeScript
- React Router
- Vite

## Getting Started

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The API runs at `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Profile
- `POST /api/profile` - Create profile
- `GET /api/profile` - Get your profile
- `PATCH /api/profile` - Update profile

### Discovery & Matching
- `GET /api/discover` - Get compatible profiles
- `POST /api/discover/action` - Express interest or pass
- `GET /api/matches` - Get mutual matches

### Messaging
- `POST /api/messages` - Send message
- `GET /api/messages/{user_id}` - Get conversation
- `GET /api/conversations` - List all conversations

## Profile Questionnaire

Users complete a comprehensive questionnaire:

1. **Basics** - Name, age, gender, preferences, location, bio
2. **Personality** - Big Five traits (self-assessed sliders)
3. **Values** - Core values, life goals, deal breakers
4. **Lifestyle** - Social energy, sleep schedule, habits
5. **Communication** - Texting style, love language, conflict handling
6. **Interests** - Hobbies (weighted lowest in matching)
7. **Prompts** - Open-ended questions to showcase personality

## Contributing

We welcome contributions that align with our mission of genuine connection. Please don't submit features that would:
- Increase "engagement" at the expense of user wellbeing
- Hide matches behind artificial barriers
- Add gamification or addictive patterns
- Compromise user privacy

## License

MIT
