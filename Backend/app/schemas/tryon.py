from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class TryOnJobResponse(BaseModel):
    job_id: str
    status: Literal["queued", "processing", "completed", "failed"]
    product_id: str | None
    provider: str
    mock: bool = Field(description="True = test output, NOT an AI-generated try-on")
    result_url: str | None = None
    error: str | None = None
    created_at: datetime
    disclaimer: str = (
        "Try-on is a visual preview only, not a guarantee of garment fit or sizing."
    )
