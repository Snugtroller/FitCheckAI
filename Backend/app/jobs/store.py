"""In-memory job store. Jobs are lost when the server restarts (fine for local dev).

Replace with a database table later; keep the same functions.
"""

import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone


@dataclass
class Job:
    id: str
    product_id: str | None
    provider: str
    mock: bool
    status: str = "queued"  # queued | processing | completed | failed
    error: str | None = None
    person_key: str | None = None
    garment_key: str | None = None
    result_key: str | None = None
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


_jobs: dict[str, Job] = {}


def create_job(product_id: str | None, provider: str, mock: bool) -> Job:
    job = Job(id=uuid.uuid4().hex, product_id=product_id, provider=provider, mock=mock)
    _jobs[job.id] = job
    return job


def get_job(job_id: str) -> Job | None:
    return _jobs.get(job_id)


def delete_job(job_id: str) -> Job | None:
    return _jobs.pop(job_id, None)
