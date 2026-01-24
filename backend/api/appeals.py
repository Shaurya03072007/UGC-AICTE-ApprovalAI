from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

from backend.database import db, models
from backend.auth import monitor

router = APIRouter(tags=["Appeals"])

# Schemas
class AppealCreate(BaseModel):
    appeal_text: str

class AppealResolve(BaseModel):
    status: str # APPROVED, REJECTED
    resolution_notes: str

class AppealResponse(BaseModel):
    id: int
    institution_id: str
    appeal_text: str
    status: str
    resolver_id: Optional[int]
    resolution_notes: Optional[str]
    timestamp: datetime

# Endpoints

@router.post("/", response_model=AppealResponse)
def create_appeal(
    appeal: AppealCreate,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.get_current_user)
):
    if user.role != models.Role.INSTITUTION:
        raise HTTPException(status_code=403, detail="Only institutions can submit appeals.")

    # Check for existing pending appeal
    existing = db.query(models.Appeal).filter(
        models.Appeal.institution_id == user.institution_id, 
        models.Appeal.status == "PENDING"
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="You already have a pending appeal.")

    new_appeal = models.Appeal(
        institution_id=user.institution_id,
        appeal_text=appeal.appeal_text,
        status="PENDING"
    )
    db.add(new_appeal)
    db.commit()
    db.refresh(new_appeal)
    return new_appeal

@router.get("/", response_model=List[AppealResponse])
def get_appeals(
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.get_current_user)
):
    if user.role == models.Role.INSTITUTION:
        # Institution sees their own
        return db.query(models.Appeal).filter(models.Appeal.institution_id == user.institution_id).all()
    elif user.role in [models.Role.AUTHORITY, models.Role.ADMIN]:
        # Authority sees all (or filtered?)
        # For now, all PENDING first, then others
        return db.query(models.Appeal).order_by(models.Appeal.status, models.Appeal.timestamp.desc()).all()
    else:
        raise HTTPException(status_code=403, detail="Unauthorized")

@router.post("/{appeal_id}/resolve")
def resolve_appeal(
    appeal_id: int,
    resolution: AppealResolve,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    appeal = db.query(models.Appeal).filter(models.Appeal.id == appeal_id).first()
    if not appeal:
        raise HTTPException(status_code=404, detail="Appeal not found")

    if appeal.status != "PENDING":
        raise HTTPException(status_code=400, detail="Appeal already resolved")

    appeal.status = resolution.status
    appeal.resolver_id = user.id
    appeal.resolution_notes = resolution.resolution_notes
    
    # Audit Log
    log = models.AuditLog(
        user_id=user.id,
        action=f"APPEAL_{resolution.status}",
        target_institution_id=appeal.institution_id,
        details=f"Notes: {resolution.resolution_notes}"
    )
    db.add(log)

    # If APPROVED, we might want to UNLOCK the institution automatically?
    # Or set their status to "UNDER_REVIEW"?
    # The user said: "if he likes he can start re verification"
    # So if APPROVED, we should probably UNLOCK the evaluation lock?
    # But usually, it means "Granted Re-verification".
    
    if resolution.status == "APPROVED":
        # Additional Logic: Reset Status? Unlock?
        # For now, we trust the Authority to manually Unlock/Edit status via the other tools.
        # But maybe we should auto-unlock if it was locked?
        pass

    db.commit()
    return {"msg": f"Appeal {resolution.status}"}
