"""Hugging Face try-on provider: calls the public Gradio Space yisol/IDM-VTON.

Verified on 23 Dec 2026 with gradio_client's Client("yisol/IDM-VTON").view_api():

    predict(dict, garm_img, garment_des, is_checked, is_checked_crop,
            denoise_steps, seed, api_name="/tryon") -> (output, masked_image_output)

    dict:          ImageEditor Dict(background: filepath, layers: List[filepath], composite)
    garm_img:      filepath
    garment_des:   str
    is_checked:    bool  (auto-generate mask, default True)
    is_checked_crop: bool (auto-crop & resize, default False)
    denoise_steps: number (20-40, default 30)
    seed:          number (default 42)

Notes:
- The Space runs on ZeroGPU (free, but with a daily GPU-time quota per account:
  ~5 min/day with a free HF token, ~2 min/day anonymous, per HF docs).
- Model licence: CC BY-NC-SA 4.0 (non-commercial).
- IDM-VTON is trained on upper-body garments; trousers/dresses give poor results.
"""

import asyncio
import logging
import tempfile
from pathlib import Path

from PIL import Image

from .base import ProviderUnavailable, TryOnProvider, TryOnResult

log = logging.getLogger("fitcheck.hf")

DEFAULT_SPACE = "yisol/IDM-VTON"


class HuggingFaceTryOnProvider(TryOnProvider):
    name = "huggingface"
    is_mock = False

    def __init__(self, token: str, model_or_space: str, timeout_seconds: int = 240):
        self.token = token or None  # never log this
        self.space = model_or_space or DEFAULT_SPACE
        self.timeout = timeout_seconds

    async def generate(self, person_image, garment_image, garment_description=None):
        try:
            return await asyncio.wait_for(
                asyncio.to_thread(
                    self._run, person_image, garment_image, garment_description
                ),
                timeout=self.timeout,
            )
        except asyncio.TimeoutError:
            raise ProviderUnavailable(
                "The AI model took too long (the free GPU queue may be busy). Try again later."
            )

    def _run(self, person: Image.Image, garment: Image.Image, description: str | None):
        from gradio_client import Client, handle_file

        with tempfile.TemporaryDirectory() as tmp:
            person_path = Path(tmp) / "person.jpg"
            garment_path = Path(tmp) / "garment.jpg"
            person.save(person_path, "JPEG", quality=95)
            garment.save(garment_path, "JPEG", quality=95)

            try:
                client = Client(self.space, token=self.token, verbose=False)
                output_path, _mask = client.predict(
                    dict={
                        "background": handle_file(str(person_path)),
                        "layers": [],
                        "composite": None,
                    },
                    garm_img=handle_file(str(garment_path)),
                    garment_des=description or "garment",
                    is_checked=True,
                    is_checked_crop=True,  # helps with full-body phone photos
                    denoise_steps=30,
                    seed=42,
                    api_name="/tryon",
                )
            except Exception as e:  # gradio_client raises various error types
                raise ProviderUnavailable(_friendly_error(e)) from None

            with Image.open(output_path) as img:
                return TryOnResult(image=img.convert("RGB"), mock=False)


def _friendly_error(e: Exception) -> str:
    msg = str(e).lower()
    log.warning("Hugging Face call failed: %s: %s", type(e).__name__, str(e)[:300])
    if "quota" in msg or "zerogpu" in msg or "exceeded" in msg:
        return (
            "Free AI quota used up for today (Hugging Face ZeroGPU limit). "
            "Try again after it resets in 24 hours."
        )
    if "401" in msg or "unauthorized" in msg or "invalid token" in msg:
        return "Hugging Face token is invalid. Check HF_TOKEN in Backend/.env."
    if "sleep" in msg or "paused" in msg or "building" in msg or "503" in msg:
        return "The AI model is starting up or unavailable. Try again in a few minutes."
    if "429" in msg or "rate" in msg or "too many" in msg:
        return "Too many requests to the AI model. Wait a minute and try again."
    return "The AI model is unavailable right now. Try again later."
