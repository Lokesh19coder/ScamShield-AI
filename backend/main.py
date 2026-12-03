"""FastAPI configuration and HTTP routes for ScamShield."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from detection_engine import analyze_content
from schemas import AnalyzeRequest, AnalyzeResponse

# FastAPI uses this title in the generated Swagger documentation.
app = FastAPI(title="ScamShield API")

# Set CORS_ORIGINS in production to the Vercel site's exact origin(s), separated
# by commas. The local Vite origins are used when no value is configured.
default_cors_origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
]
configured_origins = os.getenv("CORS_ORIGINS", "")
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in configured_origins.split(",")
    if origin.strip()
] or default_cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    """Return a basic message so a visitor can confirm the API is running."""
    return {"message": "ScamShield API is running"}


@app.get("/health")
def health_check():
    """Return a simple health status that can be used for a quick check."""
    return {"status": "healthy"}


@app.post("/api/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    """Validate submitted content and return its preliminary rule-based review."""
    return analyze_content(request)
