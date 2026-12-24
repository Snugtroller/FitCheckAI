"""Mock provider for API and UI integration ONLY. It does not perform any try-on.

Output: the person photo with the garment as a small inset and a red
"MOCK - NOT AI TRY-ON" banner, so it can never be mistaken for a real result.
"""

import asyncio

from PIL import Image, ImageDraw

from .base import TryOnProvider, TryOnResult


class MockTryOnProvider(TryOnProvider):
    name = "mock"
    is_mock = True

    async def generate(self, person_image, garment_image, garment_description=None):
        await asyncio.sleep(1.5)  # simulate latency so the app's loading state is visible

        out = person_image.copy()
        w, h = out.size

        inset = garment_image.copy()
        inset.thumbnail((w // 3, h // 3))
        out.paste(inset, (w - inset.width - 10, 10))

        draw = ImageDraw.Draw(out)
        band = max(40, h // 12)
        draw.rectangle([0, h - band, w, h], fill=(200, 30, 30))
        text = "MOCK - NOT AI TRY-ON"
        tw = draw.textlength(text)
        draw.text(((w - tw) / 2, h - band / 2 - 6), text, fill="white")

        return TryOnResult(image=out, mock=True)
