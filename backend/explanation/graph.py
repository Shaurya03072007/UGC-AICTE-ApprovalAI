from typing import Dict, Any

def generate_explanation_graph(policy_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Transforms the policy result into a user-facing explanation graph.
    This graph drives the Report UI and Chatbot.
    """
    inst_id = policy_result["institution_id"]
    status = policy_result["overall_status"]
    
    # Aggregate Branch Insights
    strengths = []
    weaknesses = []
    actions = []
    
    # Logic trace for "Why?"
    logic_trace = []
    
    for branch in policy_result["branches"]:
        b_name = branch["branch"]
        b_dec = branch["final_decision"]
        scores = branch["scores"]
        meta = branch["meta"]
        policy_reasons = branch["policy_reasons"]
        
        prefix = f"[{b_name}]"
        
        # 1. Strengths
        if (scores.get("outcome") or 0) > 0.8:
            strengths.append(f"{prefix} Excellent outcomes (Placement/Research)")
        if (scores.get("environment") or 0) > 0.8:
            strengths.append(f"{prefix} Superior student life quality")
            
        # 2. Weaknesses & Logic
        if b_dec != "APPROVED":
            for reason in policy_reasons:
                weaknesses.append(f"{prefix} {reason}")
                logic_trace.append(f"{prefix} Triggered: {reason}")
                
        # 3. Actions
        if "Faculty Shortage" in str(policy_reasons):
             actions.append(f"{prefix} Recruitment Drive: Increase faculty by 15%")
        if "Labs" in str(policy_reasons):
             actions.append(f"{prefix} Infrastructure: Upgrade Lab Capacity")
             
    # De-duplicate
    strengths = list(set(strengths))
    weaknesses = list(set(weaknesses))
    actions = list(set(actions))
    
    return {
        "institution_id": inst_id,
        "decision": status,
        "confidence": 0.98, # Synthetic confidence in our rule system
        "generated_at": "2024-01-22T12:00:00Z", # Placeholder or real
        "explanation": {
            "strengths": strengths,
            "weaknesses": weaknesses,
            "required_actions": actions,
            "logic_trace": logic_trace
        },
        "raw_scores": policy_result # Admin/Authority view data
    }
