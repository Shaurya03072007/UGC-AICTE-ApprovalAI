from sqlalchemy import Column, Integer, String, Enum, DateTime, ForeignKey, Text, Boolean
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
