from backend.database.db import SessionLocal
from backend.database.models import InstitutionMetrics

session = SessionLocal()
inst_id = "TKRC"
records = session.query(InstitutionMetrics).filter(InstitutionMetrics.institution_id == inst_id).all()

print(f"--- Data for {inst_id} ---")
if not records:
    print("NO DATA FOUND.")
else:
    for r in records:
        print(f"Year: {r.year}, Score: {r.compliance_score}, Decision: {r.approval_outcome}")
        print(f"Analysis Preview: {r.detailed_analysis[:50]}...")
session.close()
