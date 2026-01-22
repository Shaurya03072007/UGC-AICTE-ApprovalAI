from fastapi import APIRouter, Depends, HTTPException, status
from backend.auth import monitor
from backend.database import models
from backend.scoring import engine
from backend.policy import rules
from backend.explanation import graph

router = APIRouter(prefix="/institutions", tags=["Institutions"])

@router.get("/{institution_id}/report")
def get_institution_report(
    institution_id: str,
    user: models.User = Depends(monitor.get_current_user)
):
    """
    Generates the full regulatory report.
    - Institution Users: See their own report only.
    - Authority Users: Can see any report.
    """
    
    # Access Control
    if user.role == models.Role.INSTITUTION:
        if user.institution_id != institution_id:
            raise HTTPException(status_code=403, detail="Unauthorized to view this institution.")
            
    # 1. Run Scoring Engine
    scored_data = engine.score_institution(institution_id)
    if "error" in scored_data:
        raise HTTPException(status_code=404, detail="Data not found or processing error.")
        
    # 2. Apply Policy
    policy_result = rules.evaluate_institution(scored_data)
    
    # 3. Generate Explanation
    explanation_graph = graph.generate_explanation_graph(policy_result)
    
    # Filter for Institution View (Hide raw scores? Requirements said "CANNOT see raw scores")
    if user.role == models.Role.INSTITUTION:
        # redacted view
        return {
            "decision": explanation_graph["decision"],
            "confidence": explanation_graph["confidence"],
            "explanation": explanation_graph["explanation"],
            # No 'raw_scores'
        }
    
    return explanation_graph
