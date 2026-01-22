
import sys
import os
import requests
from backend.database import db, models
from backend.auth import jwt

# Add project root to path
sys.path.append(os.getcwd())

API_URL = "http://127.0.0.1:8001"

def setup_test_data():
    session = db.SessionLocal()
    
    # 1. Create Test Institution
    email = "test_inst_fix@test.com"
    inst_id = "INST_TEST_FIX"
    user = session.query(models.User).filter_by(email=email).first()
    if not user:
        user = models.User(
            email=email,
            hashed_password=jwt.get_password_hash("password"),
            role=models.Role.INSTITUTION,
            institution_id=inst_id,
            is_approved=True
        )
        session.add(user)
    else:
        user.is_approved = True # Ensure approved
    
    # 2. Create Test Authority
    auth_email = "test_auth_fix@test.com"
    auth_user = session.query(models.User).filter_by(email=auth_email).first()
    if not auth_user:
        auth_user = models.User(
            email=auth_email,
            hashed_password=jwt.get_password_hash("password"),
            role=models.Role.AUTHORITY,
            is_approved=True
        )
        session.add(auth_user)
    
    session.commit()
    session.close()
    print("Test users ensured.")

def verify_login_response():
    print("\nVerifying Login Response includes institution_id...")
    resp = requests.post(f"{API_URL}/auth/token", data={
        "username": "test_inst_fix@test.com",
        "password": "password"
    })
    if resp.status_code != 200:
        print(f"Login failed: {resp.status_code} {resp.text}")
        return False
    
    data = resp.json()
    print(f"Response keys: {data.keys()}")
    
    if "institution_id" in data and data["institution_id"] == "INST_TEST_FIX":
        print("SUCCESS: institution_id is present and correct.")
        return True
    else:
        print("FAILURE: institution_id missing or incorrect.")
        return False

def verify_authority_queue():
    print("\nVerifying Authority Queue sees the institution from DB...")
    # Login as Authority
    auth_resp = requests.post(f"{API_URL}/auth/token", data={
        "username": "test_auth_fix@test.com",
        "password": "password"
    })
    token = auth_resp.json()["access_token"]
    
    # Get Queue
    resp = requests.get(f"{API_URL}/api/authority/queue", headers={
        "Authorization": f"Bearer {token}"
    })
    
    if resp.status_code != 200:
        print(f"Queue fetch failed: {resp.status_code} {resp.text}")
        return False
        
    queue = resp.json()
    print(f"Queue length: {len(queue)}")
    
    found = any(q["institution_id"] == "INST_TEST_FIX" for q in queue)
    if found:
        print("SUCCESS: Test institution found in queue.")
        return True
    else:
        print("FAILURE: Test institution NOT found in queue.")
        print("Queue contents:", queue)
        return False

if __name__ == "__main__":
    try:
        setup_test_data()
        r1 = verify_login_response()
        r2 = verify_authority_queue()
        
        if r1 and r2:
            print("\nALL VERIFICATION TESTS PASSED.")
            exit(0)
        else:
            print("\nSOME TESTS FAILED.")
            exit(1)
            
    except Exception as e:
        print(f"Error during verification: {e}")
        exit(1)
