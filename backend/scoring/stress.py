from typing import Dict, Any

def compute_stress_score(deltas: Dict[str, float]) -> Dict[str, Any]:
    """
    Computes Stress Score [0.0, 1.0].
    High Score = LOW Stress (Positive Health).
    Low Score = HIGH Stress (Collapse).
    """
    score = 1.0
    flags = []
    
    # 1. Faculty Attrition (Negative Delta)
    # faculty_count_delta
    fd = deltas.get("faculty_count_delta", 0)
    if fd < -2:
        score -= 0.2
        flags.append(f"Faculty Attrition Detected ({int(fd)} lost)")
        
    # 2. Placement Drop
    pd = deltas.get("placement_rate_delta", 0)
    if pd < -0.05:
        score -= 0.15
        flags.append(f"Placement Rate Dropping ({pd*100:.1f}%)")
        
    return {
        "score": max(0.0, score),
        "flags": flags
    }
