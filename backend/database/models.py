from sqlalchemy import Column, Integer, String, Enum, DateTime, ForeignKey, Text, Boolean, Float
from sqlalchemy.sql import func
from .db import Base
import enum

class Role(str, enum.Enum):
    INSTITUTION = "INSTITUTION"
    AUTHORITY = "AUTHORITY"
    ADMIN = "ADMIN"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(Enum(Role))
    institution_id = Column(String(50), nullable=True) # Only for institutions
    is_approved = Column(Boolean, default=False) # Needs Admin approval for Institutions
    
    # User Life Cycle
    is_active = Column(Boolean, default=True)   # False = Disabled (Appeal needed)
    is_deleted = Column(Boolean, default=False) # True = Soft Deleted
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class EvaluationLock(Base):
    """
    Ensures only one Authority can evaluate an institution at a time.
    """
    __tablename__ = "evaluation_locks"

    institution_id = Column(String(50), primary_key=True) # Shared ID with CSV
    authority_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    locked_at = Column(DateTime(timezone=True), server_default=func.now())

class Complaint(Base):
    """
    Structured complaints raised by Institutions.
    """
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(String(50), nullable=False, index=True)
    description = Column(Text, nullable=False)
    related_metric = Column(String(100), nullable=True)
    status = Column(String(50), default="OPEN") # OPEN, RESOLVED, REJECTED
    authority_response = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class InstitutionMetrics(Base):
    """
    Stores historical and current compliance data for institutions.
    Replaces the raw CSV storage.
    """
    __tablename__ = "institution_metrics"

    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(String(50), index=True, nullable=False)
    year = Column(Integer, nullable=False, index=True)
    branch = Column(String(50), nullable=False)
    
    # Core Decision Metrics
    approval_outcome = Column(String(50), nullable=False) # Approved, Rejected, Conditional
    compliance_score = Column(Integer, nullable=False)
    detailed_analysis = Column(Text, nullable=True) # The "Narrative"
    
    # Raw Data (we store key metrics for potential querying)
    faculty_count = Column(Integer)
    placement_rate = Column(Float)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class ChatHistory(Base):
    """
    Logs all chat interactions for audit and review.
    """
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(String(50), index=True, nullable=True) # Optional, if logged in
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Optional
    query = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class AuditLog(Base):
    """
    Logs critical actions like Status Overrides, Approvals, and Deletions.
    """
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False) # Who performed the action
    action = Column(String(100), nullable=False) # e.g. "STATUS_OVERRIDE"
    target_institution_id = Column(String(50), nullable=True)
    details = Column(Text, nullable=True) # JSON or Text description
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class Appeal(Base):
    """
    Formal request for Re-verification of AI Decision.
    """
    __tablename__ = "appeals"

    id = Column(Integer, primary_key=True, index=True)
    institution_id = Column(String(50), index=True, nullable=False)
    appeal_text = Column(Text, nullable=False)
    status = Column(String(50), default="PENDING") # PENDING, APPROVED (Re-verify), REJECTED
    resolver_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
