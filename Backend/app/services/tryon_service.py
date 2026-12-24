import io
import logging

import httpx
from fastapi import HTTPException, status
from PIL import Image

from app.core.config import get_settings
from app.jobs.store import Job
from app.services.image_validation import decode_image, encode_jpeg
from app.services.providers import ProviderUnavailable, TryOnProvider
from app.services.storage import get_storage

log = logging.getLogger("fitcheck.tryon")


async def fetch_catalogue_garment(url: str) -> bytes:
    """Download a garment image from the backend catalogue's own URL (not user input)."""
    max_bytes = get_settings().max_upload_bytes
    try:
        async with httpx.AsyncClient(timeout=20, follow_redirects=True) as client:
            r = await client.get(url)
            r.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(
            status.HTTP_502_BAD_GATEWAY, "Could not download the product image."
        )
    if len(r.content) > max_bytes:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Product image is too large.")
    return r.content


async def run_job(job: Job, provider: TryOnProvider, description: str | None) -> None:
    """Runs in the background after the API has returned 202."""
    storage = get_storage()
    job.status = "processing"
    try:
        person = Image.open(io.BytesIO(storage.read(job.person_key))).convert("RGB")
        garment = Image.open(io.BytesIO(storage.read(job.garment_key))).convert("RGB")
        result = await provider.generate(person, garment, description)
        job.result_key = storage.save("outputs", encode_jpeg(result.image))
        job.mock = result.mock
        job.status = "completed"
    except ProviderUnavailable as e:
        job.status, job.error = "failed", str(e)
    except Exception:
        log.exception("Try-on job %s failed", job.id)  # no image bytes or tokens logged
        job.status, job.error = "failed", "Unexpected error while generating try-on."


def store_validated(data: bytes, field: str) -> str:
    img = decode_image(data, field)
    return get_storage().save("uploads", encode_jpeg(img))
