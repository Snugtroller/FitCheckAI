from app.core.config import get_settings

from .base import ProviderUnavailable, TryOnProvider, TryOnResult
from .huggingface import HuggingFaceTryOnProvider
from .mock import MockTryOnProvider


def get_provider() -> TryOnProvider:
    s = get_settings()
    if s.tryon_provider == "huggingface":
        return HuggingFaceTryOnProvider(
            s.hf_token, s.hf_model_or_space, s.hf_timeout_seconds
        )
    return MockTryOnProvider()


__all__ = ["get_provider", "ProviderUnavailable", "TryOnProvider", "TryOnResult"]
