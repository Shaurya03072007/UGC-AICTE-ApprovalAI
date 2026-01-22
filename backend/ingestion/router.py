from fastapi import APIRouter, UploadFile, File, Depends, Form
from backend.auth import monitor
from backend.database import models
from backend.ingestion import storage

router = APIRouter(prefix="/ingest", tags=["Ingestion"])

@router.post("/upload")
def upload_institution_data(
    institution_id: str = Form(...),
    file: UploadFile = File(...),
    user: models.User = Depends(monitor.require_authority)
):
    """
    AUTHORITY ONLY.
    Uploads a new CSV for a specific institution.
    """
    result = storage.save_upload(file, institution_id)
    
    # Log this action (Audit)
    # TODO: Connect to DB Audit Log
    
    return {
        "status": "success",
        "detail": "File uploaded and hashed.",
        "file_info": result
    }
