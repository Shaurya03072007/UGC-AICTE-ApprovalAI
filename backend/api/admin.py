from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import db, models
from backend.auth.monitor import require_admin
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/admin", tags=["Admin User Management"])

# Pydantic Schemas
class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    institution_id: Optional[str]
    is_active: bool
    is_deleted: bool
    is_approved: bool
    created_at: datetime
    
    class Config:
        orm_mode = True

class StatusUpdate(BaseModel):
    is_active: bool

# 1. LIST ALL USERS
@router.get("/users", response_model=List[UserResponse])
async def list_users(
    skip: int = 0, 
    limit: int = 100, 
    admin: models.User = Depends(require_admin), 
    db: Session = Depends(db.get_db)
):
    # Only show non-deleted users by default? Or all? 
    # Usually admin sees all.
    users = db.query(models.User).filter(models.User.is_deleted == False).offset(skip).limit(limit).all()
    return users

# 2. TOGGLE ACTIVE STATUS (Disable/Enable)
@router.put("/users/{user_id}/status")
async def update_user_status(
    user_id: int, 
    status: StatusUpdate,
    admin: models.User = Depends(require_admin), 
    db: Session = Depends(db.get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.is_active = status.is_active
    db.commit()
    
    action = "activated" if status.is_active else "deactivated"
    return {"msg": f"User {user.email} has been {action}."}

# 3. SOFT DELETE USER
@router.delete("/users/{user_id}")
async def delete_user(
    user_id: int, 
    admin: models.User = Depends(require_admin), 
    db: Session = Depends(db.get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Soft Delete
    user.is_deleted = True
    user.is_active = False # Also deactivate
    db.commit()
    
    return {"msg": f"User {user.email} has been deleted."}
    return {"msg": f"User {user.email} has been deleted."}

# 4. VIEW LOGS
@router.get("/logs/audit")
def get_audit_logs(
    limit: int = 50,
    db: Session = Depends(db.get_db),
    admin: models.User = Depends(require_admin)
):
    """
    View global audit trail (Overrides, Approvals, etc.)
    """
    logs = db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).limit(limit).all()
    # Join with User email details if possible, or just return raw
    results = []
    for log in logs:
        # Resolve User Email
        user = db.query(models.User).filter(models.User.id == log.user_id).first()
        results.append({
            "id": log.id,
            "user_email": user.email if user else "Unknown",
            "action": log.action,
            "target": log.target_institution_id,
            "details": log.details,
            "timestamp": log.timestamp
        })
    return results

@router.get("/logs/chat")
def get_chat_history(
    institution_id: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(db.get_db),
    admin: models.User = Depends(require_admin)
):
    """
    View global chat history. Can filter by institution.
    """
    query = db.query(models.ChatHistory)
    if institution_id:
        query = query.filter(models.ChatHistory.institution_id == institution_id)
        
    chats = query.order_by(models.ChatHistory.timestamp.desc()).limit(limit).all()
    return chats
