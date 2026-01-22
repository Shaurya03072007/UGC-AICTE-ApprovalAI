import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

# Use SQLite for testing/sandbox to avoid mysql dependency issues
DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Create tables
def init_db():
    from backend.auth.jwt import get_password_hash
    from backend.database import models
    Base.metadata.create_all(bind=engine)
    
    # Auto-create Default Admin
    db = SessionLocal()
    try:
        admin_email = "jshauryareddy@gmail.com"
        if not db.query(models.User).filter(models.User.email == admin_email).first():
            print("Creating Default Admin User...")
            admin = models.User(
                email=admin_email,
                hashed_password=get_password_hash("Jddreddy9**"),
                role=models.Role.ADMIN,
                is_approved=True
            )
            db.add(admin)
            db.commit()
    except Exception as e:
        print(f"Error creating admin: {e}")
    finally:
        db.close()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
