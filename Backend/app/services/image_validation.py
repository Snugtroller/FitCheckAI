"""Validate uploaded images by their real content, not their filename or MIME type."""

import io

from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
Image.MAX_IMAGE_PIXELS = 40_000_000  # guard against decompression bombs


async def read_limited(upload: UploadFile, max_bytes: int) -> bytes:
    """Read the upload, refusing anything larger than max_bytes."""
    data = await upload.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(
            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            f"Image is larger than {max_bytes // (1024 * 1024)} MB.",
        )
    if not data:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Uploaded file is empty.")
    return data


def decode_image(data: bytes, field: str = "image") -> Image.Image:
    """Check the bytes are a real JPG/PNG/WEBP and return an RGB image.

    Re-encoding later also strips EXIF metadata (e.g. GPS location) from photos.
    """
    try:
        with Image.open(io.BytesIO(data)) as probe:
            fmt = probe.format
            probe.verify()  # detects truncated/corrupt files
        if fmt not in ALLOWED_FORMATS:
            raise HTTPException(
                status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                f"{field}: only JPG, PNG and WEBP are accepted.",
            )
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img)  # respect phone rotation
        return img.convert("RGB")
    except HTTPException:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError, Image.DecompressionBombError):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, f"{field}: file is not a valid image or is corrupt."
        )


def encode_jpeg(img: Image.Image) -> bytes:
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=90)
    return buf.getvalue()
