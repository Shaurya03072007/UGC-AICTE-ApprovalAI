import sys
import os
import json
import math
import numpy as np

# Add backend to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.scoring import engine

def test_sanitize_for_json():
    print("Testing sanitize_for_json...")
    
    data = {
        "normal_int": 1,
        "normal_float": 1.23,
        "numpy_int": np.int64(10),
        "numpy_float": np.float64(3.14),
        "nan_val": float('nan'),
        "inf_val": float('inf'),
        "numpy_nan": np.nan,
        "list_with_nan": [1, float('nan'), 3],
        "dict_with_nan": {"a": float('nan')},
        "numpy_array": np.array([1.0, np.nan, 2.0])
    }
    
    print(f"Input: {data}")
    
    sanitized = engine.sanitize_for_json(data)
    
    print(f"Sanitized: {sanitized}")
    
    try:
        json_str = json.dumps(sanitized)
        print("Success! JSON serialization worked.")
        print(f"JSON: {json_str}")
    except ValueError as e:
        print(f"FAILED: JSON serialization error: {e}")
        sys.exit(1)
        
    # Assertions
    assert sanitized["nan_val"] is None
    assert sanitized["inf_val"] is None
    assert sanitized["numpy_nan"] is None
    assert sanitized["list_with_nan"][1] is None
    assert sanitized["dict_with_nan"]["a"] is None
    assert sanitized["numpy_array"][1] is None

if __name__ == "__main__":
    try:
        test_sanitize_for_json()
    except Exception as e:
        print(f"An error occurred: {e}")
        sys.exit(1)
