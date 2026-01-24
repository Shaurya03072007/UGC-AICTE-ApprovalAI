from backend.database.db import engine, Base
from backend.database import models

def migrate():
    print("Creating new tables (ChatHistory, AuditLog)...")
    # create_all will only create tables that don't exist
    Base.metadata.create_all(bind=engine)
    print("Migration Complete.")

if __name__ == "__main__":
    migrate()
