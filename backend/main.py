"""
Resonance - A Dating App That Actually Wants You to Find Love

Philosophy:
- Match based on genuine compatibility, not engagement metrics
- Show ALL compatible matches (no artificial scarcity)
- Transparent compatibility scores with explanations
- No dark patterns, no addictive features
- Privacy-first design

This app optimizes for long-term relationship success, not daily active users.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database on startup."""
    await init_db()
    yield


app = FastAPI(
    title="Resonance",
    description="A dating app focused on genuine compatibility",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(router, prefix="/api")


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "app": "Resonance",
        "status": "running",
        "mission": "Help people find genuine connection",
    }


@app.get("/api/health")
async def health():
    """Health check."""
    return {"status": "healthy"}
