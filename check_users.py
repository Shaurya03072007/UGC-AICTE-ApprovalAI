
import sys
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add the project root to sys.path so we can import backend code
sys.path.append(os.getcwd())

from backend.database.models import User, Base, Role
from backend.database.db import DATABASE_URL

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

try:
    users = db.query(User).all()
    print(f"Total Users: {len(users)}")
    for u in users:
        print(f"ID: {u.id} | Email: '{u.email}' | Role: {u.role} | Approved: {u.is_approved}")
except Exception as e:
    print(f"Error querying users: {e}")
finally:
    db.close()
