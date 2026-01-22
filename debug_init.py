
import sys
import os

sys.path.append(os.getcwd())

from backend.database.db import init_db, SessionLocal
from backend.database import models

print("Running init_db explicitly...")
try:
    init_db()
    print("init_db completed.")
except Exception as e:
    print(f"init_db crashed: {e}")

print("Checking users...")
db = SessionLocal()
users = db.query(models.User).all()
print(f"Users found: {len(users)}")
for u in users:
    print(u.email)
db.close()
