import sys
import os
import shutil
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

# Mock db init
from backend.database import db
db.init_db = MagicMock()

from backend.main import app
from backend.auth import monitor
from backend.database import models

client = TestClient(app)

# --- Helper to override auth ---
def override_auth(role, inst_id="INST_A"):
    def mock_user():
        return models.User(role=role, id=1, email=f"{role}@test.com", institution_id=inst_id)
    app.dependency_overrides[monitor.get_current_user] = mock_user

# --- Test Cases ---

def test_institution_upload_own_data():
    """Institution uploading for themselves: Should Succeed"""
    override_auth(models.Role.INSTITUTION, "INST_A")

    with open("test.csv", "w") as f:
        f.write("a,b\n1,2")

    with open("test.csv", "rb") as f:
        response = client.post(
            "/ingest/upload",
            data={"institution_id": "INST_A"},
            files={"file": ("test.csv", f, "text/csv")}
        )

    os.remove("test.csv")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.json()}"

def test_institution_upload_other_data():
    """Institution uploading for another institution: Should Fail"""
    override_auth(models.Role.INSTITUTION, "INST_A")

    with open("test.csv", "w") as f:
        f.write("a,b\n1,2")

    with open("test.csv", "rb") as f:
        response = client.post(
            "/ingest/upload",
            data={"institution_id": "INST_B"},
            files={"file": ("test.csv", f, "text/csv")}
        )

    os.remove("test.csv")
    assert response.status_code == 403, f"Expected 403, got {response.status_code}"
    assert "Unauthorized" in response.json()["detail"]

def test_authority_upload_any_data():
    """Authority uploading for any institution: Should Succeed"""
    override_auth(models.Role.AUTHORITY)

    with open("test.csv", "w") as f:
        f.write("a,b\n1,2")

    with open("test.csv", "rb") as f:
        response = client.post(
            "/ingest/upload",
            data={"institution_id": "INST_B"},
            files={"file": ("test.csv", f, "text/csv")}
        )

    os.remove("test.csv")
    assert response.status_code == 200

if __name__ == "__main__":
    # Manually run if executed directly
    try:
        test_institution_upload_own_data()
        print("PASS: Institution Own Upload")
        test_institution_upload_other_data()
        print("PASS: Institution Other Upload (Blocked)")
        test_authority_upload_any_data()
        print("PASS: Authority Any Upload")
    except AssertionError as e:
        print(f"FAIL: {e}")
