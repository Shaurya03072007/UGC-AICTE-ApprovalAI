import sys
import os

# Add project root to path
sys.path.append(os.getcwd())

try:
    from backend import main
    print("Backend loaded successfully")
except Exception as e:
    print(f"Backend failed to load: {e}")
    import traceback
    traceback.print_exc()
