from fastapi import APIRouter, BackgroundTasks, File, Form, HTTPException, UploadFile, status
from fastapi.responses import FileResponse

from app.catalogue import get_product
from app.core.config import get_settings
from app.jobs import store
from app.schemas.tryon import TryOnJobResponse
from app.services.image_validation import read_limited
from app.services.providers import get_provider
from app.services.storage import get_storage
from app.services.tryon_service import fetch_catalogue_garment, run_job, store_validated

router = APIRouter(prefix="/api/tryon", tags=["try-on"])

# NOTE: there is no authentication yet. Anyone who knows a job_id can view or
# delete that job. Job IDs are random 128-bit values. Add auth before deploying.


def to_response(job: store.Job) -> TryOnJobResponse:
    return TryOnJobResponse(
        job_id=job.id,
        status=job.status,
        product_id=job.product_id,
        provider=job.provider,
        mock=job.mock,
        result_url=f"/api/tryon/{job.id}/result" if job.status == "completed" else None,
        error=job.error,
        created_at=job.created_at,
    )


def get_job_or_404(job_id: str) -> store.Job:
    job = store.get_job(job_id)
    if job is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found.")
    return job


@router.post("", response_model=TryOnJobResponse, status_code=status.HTTP_202_ACCEPTED)
async def create_tryon(
    background: BackgroundTasks,
    person_image: UploadFile = File(..., description="JPG, PNG or WEBP photo of the person"),
    product_id: str | None = Form(None, description="Product ID from the catalogue"),
    garment_image: UploadFile | None = File(
        None, description="Optional: garment image, for testing without a catalogue"
    ),
):
    max_bytes = get_settings().max_upload_bytes

    product = get_product(product_id) if product_id else None
    if product_id and product is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Unknown product_id.")
    if product is None and garment_image is None:
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY, "Send a product_id or a garment_image."
        )

    # Validate everything before writing anything to disk.
    person_bytes = await read_limited(person_image, max_bytes)
    if garment_image is not None:
        garment_bytes = await read_limited(garment_image, max_bytes)
    else:
        garment_bytes = await fetch_catalogue_garment(product["image"])

    person_key = store_validated(person_bytes, "person_image")
    try:
        garment_key = store_validated(garment_bytes, "garment_image")
    except HTTPException:
        get_storage().delete(person_key)
        raise

    provider = get_provider()
    job = store.create_job(product_id, provider.name, provider.is_mock)
    job.person_key, job.garment_key = person_key, garment_key

    description = product["name"] if product else None
    background.add_task(run_job, job, provider, description)
    return to_response(job)


@router.get("/history", include_in_schema=False)
async def history():
    raise HTTPException(
        status.HTTP_501_NOT_IMPLEMENTED, "History needs authentication, which is not built yet."
    )


@router.get("/{job_id}", response_model=TryOnJobResponse)
async def get_tryon(job_id: str):
    return to_response(get_job_or_404(job_id))


@router.get("/{job_id}/result", response_class=FileResponse)
async def get_tryon_result(job_id: str):
    job = get_job_or_404(job_id)
    if job.status != "completed" or not job.result_key:
        raise HTTPException(status.HTTP_409_CONFLICT, "Result is not ready.")
    headers = {"Cache-Control": "no-store", "X-FitCheck-Mock": str(job.mock).lower()}
    return FileResponse(get_storage().path(job.result_key), media_type="image/jpeg", headers=headers)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_tryon(job_id: str):
    job = get_job_or_404(job_id)
    storage = get_storage()
    for key in (job.person_key, job.garment_key, job.result_key):
        if key:
            storage.delete(key)
    store.delete_job(job_id)
