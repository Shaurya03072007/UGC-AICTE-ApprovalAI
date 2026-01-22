from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from backend.database import db, models
from backend.auth import jwt as auth_jwt
import os

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token")

SK = os.getenv("SECRET_KEY", "dev_secret")
ALGO = os.getenv("ALGORITHM", "HS256")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(db.get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SK, algorithms=[ALGO])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        # For Dev/Mock flow, if user doesn't exist in DB but has valid token, we might allow it?
        # Better: Strict. The Mock Login should CREATE the user if needed or we seed it.
        # Let's return the payload as a proxy user for now to avoid DB constraints blocking dev.
        # But per "Quality Bar", let's fail.
         raise credentials_exception
         
    return user

def require_authority(user: models.User = Depends(get_current_user)):
    if user.role != models.Role.AUTHORITY:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Access restricted to Authority users"
        )
    return user

def require_admin(current_user: models.User = Depends(get_current_user)):
    if current_user.role != models.Role.ADMIN:
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return current_user

def require_institution(user: models.User = Depends(get_current_user)):
    if user.role != models.Role.INSTITUTION:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Access restricted to Institution users"
        )
    return user
