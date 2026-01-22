from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from backend.auth import monitor
from backend.database import db, models

router = APIRouter(prefix="/complaints", tags=["Complaints"])

class ComplaintCreate(BaseModel):
    description: str
    related_metric: Optional[str] = None

class ComplaintResponse(BaseModel):
    id: int
    institution_id: str
    description: str
    related_metric: Optional[str]
    status: str
    authority_response: Optional[str]
    created_at: str

    class Config:
        from_attributes = True

class AuthorityReply(BaseModel):
    response: str
    status: str = "RESOLVED" # or REJECTED

@router.post("/", response_model=ComplaintResponse)
def raise_complaint(
    complaint: ComplaintCreate,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_institution)
):
    """
    INSTITUTION ONLY.
    Raise a formal complaint about a score or policy application.
    """
    new_complaint = models.Complaint(
        institution_id=user.institution_id,
        description=complaint.description,
        related_metric=complaint.related_metric
    )
    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)
    
    # Returning dict to match Pydantic model with datetime -> str conversion handled implicitly or via config?
    # Pydantic v2 handles datetime serialization automatically usually.
    return new_complaint

@router.get("/", response_model=List[ComplaintResponse])
def list_complaints(
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.get_current_user)
):
    """
    AUTHORITY: See ALL.
    INSTITUTION: See OWN.
    """
    if user.role == models.UserRole.AUTHORITY:
        return db.query(models.Complaint).all()
    else:
        return db.query(models.Complaint).filter(
            models.Complaint.institution_id == user.institution_id
        ).all()

@router.post("/{complaint_id}/respond", response_model=ComplaintResponse)
def respond_to_complaint(
    complaint_id: int,
    reply: AuthorityReply,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    """
    AUTHORITY ONLY.
    Respond to and close a complaint.
    """
    complaint = db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    complaint.authority_response = reply.response
    complaint.status = reply.status
    db.commit()
    db.refresh(complaint)
    return complaint
