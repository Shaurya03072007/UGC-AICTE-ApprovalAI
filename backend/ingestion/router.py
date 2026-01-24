from fastapi import APIRouter, UploadFile, File, Depends, Form
from sqlalchemy.orm import Session
from backend.auth import monitor
from backend.database import models, db
from backend.ingestion import storage, db_manager
from backend.scoring import engine

router = APIRouter(prefix="/ingest", tags=["Ingestion"])

@router.post("/upload")
def upload_institution_data(
    institution_id: str = Form(...),
    file: UploadFile = File(...),
    user: models.User = Depends(monitor.require_authority),
    database: Session = Depends(db.get_db)
):
    """
    AUTHORITY ONLY.
    Uploads a new CSV for a specific institution.
    """
    # 1. Save to Disk (for record keeping & fallback)
    result = storage.save_upload(file, institution_id)
    file_path = result["path"]
    
    # 2. Ingest to MySQL (The new Source of Truth)
    try:
        db_manager.ingest_campaign_data(database, institution_id, file_path)
    except Exception as e:
        return {"status": "error", "detail": f"Database ingestion failed: {str(e)}"}
    
    # 3. Trigger Scoring Engine
    score_report = None
    try:
        score_report = engine.score_institution(institution_id)
    except Exception as e:
        print(f"Scoring failed: {e}")
        score_report = {"error": "Scoring failed", "details": str(e)}
    
    return {
        "status": "success",
        "detail": "Data successfully uploaded, ingested to DB, and scored.",
        "file_info": result,
        "score_summary": score_report
    }
