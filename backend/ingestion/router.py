from fastapi import APIRouter, UploadFile, File, Depends, Form, HTTPException, status
from backend.auth import monitor
from backend.database import models
from backend.ingestion import storage

# Removed prefix here to avoid double prefixing (was /ingest/ingest/...)
router = APIRouter(tags=["Ingestion"])

@router.post("/upload")
def upload_institution_data(
    institution_id: str = Form(...),
    file: UploadFile = File(...),
    user: models.User = Depends(monitor.get_current_user)
):
    """
    Uploads a new CSV for a specific institution.
    - Institutions can upload for themselves.
    - Authorities can upload for any institution.
    """

    # Access Control
    if user.role == models.Role.INSTITUTION:
        if user.institution_id != institution_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Unauthorized: You can only upload data for your own institution."
            )
    elif user.role not in [models.Role.AUTHORITY, models.Role.ADMIN]:
        # Should not happen if roles are strictly those 3, but safety check
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Unauthorized."
        )

    result = storage.save_upload(file, institution_id)
    
    # Log this action (Audit)
    # TODO: Connect to DB Audit Log
    
    return {
        "status": "success",
        "detail": "File uploaded and hashed.",
        "file_info": result
    }
