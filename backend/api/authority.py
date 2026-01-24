from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List, Optional
from pydantic import BaseModel
import os
from datetime import datetime

from backend.auth import monitor
from backend.database import db, models
from backend.ingestion import storage

router = APIRouter(prefix="/authority", tags=["Authority Workflow"])

@router.get("/queue")
def get_review_queue(
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    """
    Lists all institutions with their Lock Status.
    """
    # 1. Get all institutions from DB
    institutions = db.query(models.User).filter(
        models.User.role == models.Role.INSTITUTION,
        models.User.is_deleted == False
    ).all()
    
    # 2. Get locks
    locks = db.query(models.EvaluationLock).all()
    lock_map = {l.institution_id: l for l in locks}
    
    queue = []
    
    for inst in institutions:
        inst_id = inst.institution_id
        if not inst_id:
            continue

        # Check for data
        has_data = False
        if os.path.exists(storage.DATA_DIR):
            inst_dir = os.path.join(storage.DATA_DIR, inst_id)
            if os.path.isdir(inst_dir) and len(os.listdir(inst_dir)) > 0:
                 has_data = True
        
        is_locked = inst_id in lock_map
        locked_by = None
        
        if is_locked:
            lock = lock_map[inst_id]
            locker = db.query(models.User).filter(models.User.id == lock.authority_user_id).first()
            locked_by = locker.email if locker else "Unknown"
            
        queue.append({
            "institution_id": inst_id,
            "email": inst.email,
            "has_data": has_data,
            "is_locked": is_locked,
            "locked_by": locked_by,
            "locked_at": lock_map[inst_id].locked_at if is_locked else None
        })
        
    return queue

@router.post("/lock/{institution_id}")
def lock_institution(
    institution_id: str,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    """
    Locks an institution for evaluation.
    """
    # Check if already locked
    existing_lock = db.query(models.EvaluationLock).filter(
        models.EvaluationLock.institution_id == institution_id
    ).first()
    
    if existing_lock:
        if existing_lock.authority_user_id == user.id:
            return {"status": "already_locked_by_you"}
        else:
             raise HTTPException(
                status_code=409, 
                detail=f"Institution is currently being evaluated by another authority."
            )
            
    # Create Lock
    new_lock = models.EvaluationLock(
        institution_id=institution_id,
        authority_user_id=user.id
    )
    db.add(new_lock)
    db.commit()
    
    return {"status": "locked", "institution_id": institution_id}

@router.post("/unlock/{institution_id}")
def unlock_institution(
    institution_id: str,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    """
    Releases the lock.
    """
    lock = db.query(models.EvaluationLock).filter(
        models.EvaluationLock.institution_id == institution_id
    ).first()
    
    if not lock:
        return {"status": "not_locked"}
        
    if lock.authority_user_id != user.id:
         raise HTTPException(
            status_code=403, 
            detail="You cannot unlock an evaluation started by someone else."
        )
        
    db.delete(lock)
    db.commit()
    
    return {"status": "unlocked"}

class StatusOverrideRequest(BaseModel):
    institution_id: str
    year: int
    branch: str
    new_status: str
    justification: str

@router.post("/override-status")
def override_status(
    request: StatusOverrideRequest,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    """
    Authority overrides the AI-generated status.
    Logged in Audit Logs.
    """
    # 1. Update Metric
    metric = db.query(models.InstitutionMetrics).filter(
        models.InstitutionMetrics.institution_id == request.institution_id,
        models.InstitutionMetrics.year == request.year,
        models.InstitutionMetrics.branch == request.branch
    ).first()
    
    if not metric:
        raise HTTPException(status_code=404, detail="Metric record not found")
        
    old_status = metric.approval_outcome
    metric.approval_outcome = request.new_status
    metric.detailed_analysis += f"\n\n[AUTHORITY OVERRIDE] Status changed from {old_status} to {request.new_status} by Authority ({user.email}). Justification: {request.justification}"
    
    # 2. Audit Log
    log = models.AuditLog(
        user_id=user.id,
        action="STATUS_OVERRIDE",
        target_institution_id=request.institution_id,
        details=f"Changed {request.year}-{request.branch} from {old_status} to {request.new_status}. Reason: {request.justification}"
    )
    db.add(log)
    db.commit()
    
    return {"msg": "Status updated and logged successfully."}

@router.get("/logs/{institution_id}")
def get_inst_chat_history(
    institution_id: str,
    db: Session = Depends(db.get_db),
    user: models.User = Depends(monitor.require_authority)
):
    """
    Get chat history for a specific institution (ReadOnly).
    """
    chats = db.query(models.ChatHistory).filter(
        models.ChatHistory.institution_id == institution_id
    ).order_by(models.ChatHistory.timestamp.desc()).all()
    
    return chats
