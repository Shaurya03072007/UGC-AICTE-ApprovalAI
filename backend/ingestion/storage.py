import shutil
import hashlib
import os
import re
from datetime import datetime
from fastapi import UploadFile, HTTPException

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data", "raw")

def validate_institution_id(institution_id: str):
    """
    Validates the institution_id to prevent directory traversal and ensure format.
    Allows alphanumeric, underscores, and hyphens.
    """
    if not re.match(r"^[a-zA-Z0-9_-]+$", institution_id):
        raise HTTPException(status_code=400, detail="Invalid institution ID format.")

def get_file_hash(file_path: str) -> str:
    sha256_hash = hashlib.sha256()
    with open(file_path, "rb") as f:
        for byte_block in iter(lambda: f.read(4096), b""):
            sha256_hash.update(byte_block)
    return sha256_hash.hexdigest()

def save_upload(file: UploadFile, institution_id: str) -> dict:
    """
    Save the uploaded CSV with immutable versioning.
    """
    validate_institution_id(institution_id)

    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")
        
    inst_dir = os.path.join(DATA_DIR, institution_id)
    os.makedirs(inst_dir, exist_ok=True)
    
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    filename = f"{institution_id}_{timestamp}.csv"
    file_path = os.path.join(inst_dir, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
        
    file_hash = get_file_hash(file_path)
    
    return {
        "filename": filename,
        "path": file_path,
        "hash": file_hash,
        "uploaded_at": timestamp
    }

def get_latest_file(institution_id: str) -> str:
    """
    Retrieves the most recent CSV file path for an institution.
    """
    validate_institution_id(institution_id)

    inst_dir = os.path.join(DATA_DIR, institution_id)
    if not os.path.exists(inst_dir):
        return None
        
    files = [f for f in os.listdir(inst_dir) if f.endswith(".csv")]
    if not files:
        return None
        
    # Sort by timestamp in filename (assuming format ID_TIMESTAMP.csv)
    # The timestamp format YYYYMMDD_HHMMSS sorts lexicographically.
    files.sort(reverse=True)
    
    return os.path.join(inst_dir, files[0])
