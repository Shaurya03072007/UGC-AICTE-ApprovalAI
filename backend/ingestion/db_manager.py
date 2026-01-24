from sqlalchemy.orm import Session
from backend.database import models
import pandas as pd
import json

def ingest_campaign_data(db: Session, institution_id: str, file_path: str):
    """
    Parses the CSV and updates the MySQL database.
    Strategy: Replace mode (Delete old data for this institution, Insert new).
    """
    try:
        # 1. Read CSV
        df = pd.read_csv(file_path)
        required_cols = ["year", "branch", "approval_outcome", "compliance_score", "detailed_analysis"]
        if not all(col in df.columns for col in required_cols):
             raise ValueError(f"CSV missing required columns: {required_cols}")

        # 2. Clear Old Data
        deleted_count = db.query(models.InstitutionMetrics).filter(
            models.InstitutionMetrics.institution_id == institution_id
        ).delete()
        print(f"[DB] Cleared {deleted_count} old records for {institution_id}")

        # 3. Bulk Insert
        metrics_objects = []
        for _, row in df.iterrows():
            metric = models.InstitutionMetrics(
                institution_id=institution_id,
                year=int(row["year"]),
                branch=str(row["branch"]),
                approval_outcome=str(row["approval_outcome"]),
                compliance_score=int(row["compliance_score"]),
                detailed_analysis=str(row["detailed_analysis"]),
                faculty_count=int(row.get("faculty_count", 0)),
                placement_rate=float(row.get("placement_rate", 0.0))
            )
            metrics_objects.append(metric)

        db.add_all(metrics_objects)
        db.commit()
        print(f"[DB] Successfully inserted {len(metrics_objects)} records.")
        return True

    except Exception as e:
        db.rollback()
        print(f"[DB ERROR] Ingestion failed: {e}")
        raise e
