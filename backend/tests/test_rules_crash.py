import sys
import os
import json

# Add backend to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.policy import rules

def test_rules_crash():
    print("Testing rules.evaluate_institution with None scores...")
    
    # Mock scored data with None values (as returned by corrected engine.py)
    scored_data = {
        "institution_id": "test_inst",
        "branches": [
            {
                "branch": "CSE",
                "year": 2024,
                "scores": {
                    "compliance": None, # Simulating NaN -> None
                    "stress": 0.8,
                    "outcome": 0.5,
                    "environment": 0.9
                },
                "meta": {
                    "compliance_violations": [],
                    "stress_flags": [],
                    "outcome_details": [],
                    "deltas": {}
                }
            }
        ]
    }
    
    try:
        result = rules.evaluate_institution(scored_data)
        print("Scoring Rules Success! Rules engine handled None.")
        
        # Now test Graph Generation
        from backend.explanation import graph
        explanation = graph.generate_explanation_graph(result)
        print("Graph Success! Explanation graph handled None.")
        
    except Exception as e:
        print(f"FAILED: Crashed: {e}")
        # Detect if it is the TypeError
        if "NoneType" in str(e) and (">" in str(e) or "<" in str(e)):
             print("Confirmed: Crash due to None comparisons.")
        sys.exit(1)

if __name__ == "__main__":
    test_rules_crash()
