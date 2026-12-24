from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.routes import tryon
from app.services.providers import get_provider

app = FastAPI(title="FitCheck AI Backend", version="0.1.0")

# Native apps don't need CORS; this only helps when testing from Expo web.
if get_settings().app_env == "development":
    app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(tryon.router)


@app.get("/", tags=["health"])
async def root():
    return {"name": "FitCheck AI Backend", "status": "ok"}


@app.get("/health", tags=["health"])
async def health():
    s = get_settings()
    provider = get_provider()
    return {
        "status": "ok",
        "environment": s.app_env,
        "provider": provider.name,
        "mock": provider.is_mock,
        "hf_token_configured": bool(s.hf_token),  # never the token itself
        "max_upload_mb": s.max_upload_mb,
    }
