from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from datetime import timedelta
from backend.database import db, models
from backend.auth import jwt
from backend.auth.monitor import get_current_user, require_admin

router = APIRouter()

@router.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(db.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not jwt.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_approved:
        raise HTTPException(status_code=403, detail="Account pending approval by Administrator.")

    access_token_expires = timedelta(minutes=jwt.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = jwt.create_access_token(
        data={"sub": user.email, "role": user.role.value, "inst_id": user.institution_id},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user.role.value, "institution_id": user.institution_id}

@router.post("/register")
async def register_institution(email: str, password: str, institution_id: str, db: Session = Depends(db.get_db)):
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
        
    new_user = models.User(
        email=email,
        hashed_password=jwt.get_password_hash(password),
        role=models.Role.INSTITUTION,
        institution_id=institution_id,
        is_approved=False 
    )
    db.add(new_user)
    db.commit()
    return {"msg": "Registration successful. Pending Admin Approval."}

@router.post("/dev-login")
async def dev_login(email: str, role: str, institution_id: str = None, db: Session = Depends(db.get_db)):
    # MOCK LOGIN for Dev - In prod use /token
    # But now we respect is_approved if user exists
    user = db.query(models.User).filter(models.User.email == email).first()
    if user and not user.is_approved:
         raise HTTPException(status_code=403, detail="Account pending approval.")
         
    # If user doesn't exist, create strictly for dev convenience? 
    # NO, stick to new flow: MUST REGISTER. 
    # But for back-compat with dev flow, we'll auto-create APPROVED if dev-login used
    if not user:
         # Auto-register for dev speed (only if using this endpoint)
         # In strict mode we'd error. logic:
         valid_role = getattr(models.Role, role, models.Role.INSTITUTION)
         user = models.User(
             email=email, 
             hashed_password=jwt.get_password_hash("password"), 
             role=valid_role,
             institution_id=institution_id,
             is_approved=True 
         )
         db.add(user)
         db.commit()
         db.refresh(user)

    access_token = jwt.create_access_token(data={"sub": user.email, "role": user.role.value, "inst_id": user.institution_id})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/create-authority")
async def create_authority(email: str, password: str, current_user: models.User = Depends(require_admin), db: Session = Depends(db.get_db)):
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    
    new_auth = models.User(
        email=email,
        hashed_password=jwt.get_password_hash(password),
        role=models.Role.AUTHORITY,
        is_approved=True 
    )
    db.add(new_auth)
    db.commit()
    return {"msg": "Authority created successfully"}

@router.get("/pending-approvals")
async def get_pending_approvals(current_user: models.User = Depends(require_admin), db: Session = Depends(db.get_db)):
    users = db.query(models.User).filter(models.User.is_approved == False).all()
    return [{"id": u.id, "email": u.email, "institution_id": u.institution_id, "created_at": u.created_at} for u in users]

@router.post("/approve/{user_id}")
async def approve_user(user_id: int, current_user: models.User = Depends(require_admin), db: Session = Depends(db.get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_approved = True
    db.commit()
    return {"msg": f"User {user.email} approved."}
