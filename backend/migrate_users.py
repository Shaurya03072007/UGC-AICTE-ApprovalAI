from backend.database.db import engine
from sqlalchemy import text

def migrate():
    print("Migrating User Schema...")
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE;"))
            print("Added 'is_active'")
        except Exception as e:
            print(f"Skipping 'is_active': {e}")
            
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_deleted BOOLEAN DEFAULT FALSE;"))
            print("Added 'is_deleted'")
        except Exception as e:
            print(f"Skipping 'is_deleted': {e}")
            
        conn.commit()
    print("Migration Complete.")

if __name__ == "__main__":
    migrate()
