from typing import Dict, Any, List

def apply_regulatory_policy(branch_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Maps latent scores to a hard regulatory decision.
    RETURNS: Modified branch_result with 'decision' and 'policy_trace'.
    """
    scores = branch_result["scores"]
    meta = branch_result["meta"]
    
    comp = scores.get("compliance") or 0.0
    stress = scores.get("stress") or 0.0
    outcome = scores.get("outcome") or 0.0
    
    decision = "APPROVED" # Default optimism
    reasons = []
    
    # 1. HARD COMPLIANCE GATE
    if comp < 0.6:
        decision = "REJECTED"
        reasons.append("Compliance Score Failure (Critical Shortages).")
        # Add specific violations
        reasons.extend(meta["compliance_violations"])
        
    elif comp < 0.9:
         # Minor compliance issues
         if decision != "REJECTED":
             decision = "CONDITIONAL"
             reasons.append("Minor Compliance Gaps.")
             reasons.extend(meta["compliance_violations"])

    # 2. STRESS CHECK
    if decision != "REJECTED" and stress < 0.5:
        decision = "CONDITIONAL"
        reasons.append("Institution Health Critical (High Stress).")
        reasons.extend(meta["stress_flags"])

    # 3. OUTCOME STANDARDS
    if decision == "APPROVED" and outcome < 0.4:
        decision = "CONDITIONAL"
        reasons.append("Outcomes below standard (Placement/Research).")
        
    return {
        **branch_result,
        "final_decision": decision,
        "policy_reasons": reasons
    }

def evaluate_institution(scored_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Applies policy to all branches.
    """
    branches = scored_data["branches"]
    evaluated_branches = [apply_regulatory_policy(b) for b in branches]
    
    # Institution Level Decision
    # If ANY branch is Rejected, is the whole inst rejected?
    # Usually: "Rejected" status applies to the branch.
    # But for the Dashboard Badge, we show the WORST status.
    
    status_priority = {"REJECTED": 0, "CONDITIONAL": 1, "APPROVED": 2}
    worst_status = "APPROVED"
    
    for b in evaluated_branches:
        if status_priority[b["final_decision"]] < status_priority[worst_status]:
            worst_status = b["final_decision"]
            
    return {
        "institution_id": scored_data["institution_id"],
        "overall_status": worst_status,
        "branches": evaluated_branches
    }
