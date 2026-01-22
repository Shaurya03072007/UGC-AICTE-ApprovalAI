from typing import Dict, Any

def compute_outcome_score(row: Dict[str, Any]) -> Dict[str, Any]:
    """
    Computes Outcome Score [0.0, 1.0].
    Weighted combination of placements and research.
    """
    # 1. Placement (0.0 to 1.0 scale naturally)
    placement = row.get("placement_rate", 0)
    if placement > 1.0: placement = 1.0 # Clip
    
    # 2. Research (Unbounded, needs normalization)
    # Assume 20 papers/year is "Great" (1.0) for a branch
    research = row.get("research_output", 0)
    research_norm = min(research / 20.0, 1.0)
    
    # Weighting: 70% Placement, 30% Research
    final_score = (placement * 0.7) + (research_norm * 0.3)
    
    details = []
    if placement < 0.5:
        details.append("Poor Placements")
    if research < 5:
        details.append("Low Research Output")
        
    return {
        "score": round(final_score, 2),
        "details": details
    }
