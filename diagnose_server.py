import requests
import sys

BASE_URL = "http://localhost:8000"

def check_path(path, method="POST"):
    url = f"{BASE_URL}{path}"
    try:
        if method == "POST":
            # We don't send data, just checking if we get 401 (Auth required) or 404 (Not Found)
            # 422 (Validation Error) also means the endpoint exists!
            response = requests.post(url, timeout=2)
        else:
            response = requests.get(url, timeout=2)
        
        print(f"[{method}] {path} -> {response.status_code} {response.reason}")
        if response.status_code != 404:
            print(f"   >>> FOUND! Endpoint exists at {path} (Status: {response.status_code})")
            return True
    except requests.exceptions.ConnectionError:
        print(f"[{method}] {path} -> Connection Refused (Server not running?)")
        return False
    except Exception as e:
        print(f"[{method}] {path} -> Error: {e}")
        return False
    return False

print("--- DIAGNOSTIC START ---")
print("Checking Server Reachability...")
if not check_path("/", "GET"):
    print("CRITICAL: Root path not reachable. Server might be down.")
    sys.exit(1)

print("\nChecking Endpoint Variants:")
found = False
if check_path("/api/ingest/upload"): found = True
if check_path("/ingest/upload"): found = True
if check_path("/ingest/ingest/upload"): found = True

if not found:
    print("\nCONCLUSION: Server is running but NO upload endpoint was found on standard paths.")
    print("Possible causes: Router not included, Prefix mismatch, or changes not reloaded.")
else:
    print("\nCONCLUSION: Endpoint found!")
