from typing import Dict, Any

# HARD REGULATORY THRESHOLDS
THRESHOLDS = {
    "faculty_ratio": 1 / 15,    # 0.066
    "phd_ratio": 0.30,          # 30%
    "lab_per_student": 1 / 25,  # 0.04
}

def compute_compliance_score(row: Dict[str, Any]) -> Dict[str, Any]:
    """
    Computes a deterministic Compliance Score [0.0, 1.0].
    
    Logic:
    - Start at 1.0
    - Major violation: -0.4
    - Minor violation: -0.1
    """
    score = 1.0
    violations = []
    
    # 1. Faculty Ratio
    fr = row.get("faculty_ratio", 0)
    if fr < THRESHOLDS["faculty_ratio"]:
        # Check severity
        if fr < 0.05: # Very low
            score -= 0.4
            violations.append(f"Critical Faculty Shortage (Ratio {fr:.3f} < {THRESHOLDS['faculty_ratio']:.3f})")
        else:
            score -= 0.15
            violations.append(f"Faculty Shortage (Ratio {fr:.3f})")

    # 2. PhD Ratio
    pr = row.get("phd_ratio", 0)
    if pr < THRESHOLDS["phd_ratio"]:
        score -= 0.15
        violations.append(f"Low PhD Count ({pr*100:.1f}%)")

    # 3. Labs
    lab = row.get("lab_per_student", 0)
    if lab < THRESHOLDS["lab_per_student"]:
        score -= 0.2
        violations.append(f"Insufficient Lab Space ({lab:.3f})")
        
    return {
        "score": max(0.0, score),
        "violations": violations
    }
