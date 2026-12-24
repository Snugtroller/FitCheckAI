from dataclasses import dataclass

from PIL import Image


@dataclass
class TryOnResult:
    image: Image.Image
    mock: bool  # True means this is NOT an AI-generated try-on


class ProviderUnavailable(Exception):
    """Raised when the hosted model is down, asleep, rate-limited or out of quota."""


class TryOnProvider:
    name = "base"
    is_mock = False

    async def generate(
        self,
        person_image: Image.Image,
        garment_image: Image.Image,
        garment_description: str | None = None,
    ) -> TryOnResult:
        raise NotImplementedError
