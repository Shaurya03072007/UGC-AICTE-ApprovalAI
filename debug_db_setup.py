import sys
import os

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database.db import init_db, SessionLocal
from backend.ingestion import db_manager
from backend.ingestion import storage
from backend.ai.rag_engine import get_engine

def setup_and_test():
    print("[1] Initializing Database Tables...")
    init_db()
    
    # HACK: Use the ID the frontend is sending ("TKRC")
    inst_id = "TKRC"
    # Get the CSV path
    file_path = storage.get_latest_file("INSTITUTION1") 
    print(f"[2] Found Data File: {file_path}")
    
    if not file_path:
        print("Error: No CSV file found to ingest.")
        return

    print("[3] Ingesting CSV to MySQL...")
    db = SessionLocal()
    try:
        db_manager.ingest_campaign_data(db, inst_id, file_path)
    finally:
        db.close()
        
    print("[4] Testing RAG Engine (MySQL Mode)...")
    # This should now read from DB, not CSV
    engine = get_engine(inst_id)
    
    response = engine.query("What is my status?")
    print(f"[RESULT] {response}")

if __name__ == "__main__":
    setup_and_test()
