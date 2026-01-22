from typing import Dict, Any

def compute_env_score(row: Dict[str, Any]) -> Dict[str, Any]:
    """
    Computes Environment Score [0.0, 1.0].
    Based on 'student_life_index' or component sub-scores.
    """
    sli = row.get("student_life_index", 0.5)
    
    # Sanitize
    if sli < 0: sli = 0
    if sli > 1: sli = 1
    
    return {
        "score": sli
    }
