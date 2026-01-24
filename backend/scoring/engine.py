from typing import List, Dict, Any
from backend.scoring import snapshot, compliance, stress, outcome, env, narrative_engine
import numpy as np

import math

def sanitize_for_json(obj):
    if isinstance(obj, (np.integer, int)):
        return int(obj)
    elif isinstance(obj, (np.floating, float)):
        if math.isnan(obj) or math.isinf(obj):
            return None
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return [sanitize_for_json(x) for x in obj.tolist()]
    elif isinstance(obj, dict):
        return {k: sanitize_for_json(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [sanitize_for_json(i) for i in obj]
    return obj

def score_institution(institution_id: str) -> Dict[str, Any]:
    """
    Orchestrates the scoring process.
    Aggregates branch-level scores into an institution-level summary.
    """
    # 1. Load Data
    try:
        latest_data_df, history_df = snapshot.load_institution_data(institution_id)
    except Exception as e:
        return {"error": str(e)}
        
    # We score PER BRANCH, then average/min?
    # Requirement: "10 years of branch-level"
    # Let's return a list vs individual branch scores.
    
    results = []
    
    try:
        # Score ALL years in history, not just the latest
        for _, row in history_df.iterrows():
            branch_name = row["branch"]
            
            # Calculate Deltas
            deltas = snapshot.calculate_deltas(row, history_df)
            
            # Compute 4 Latent Scores
            comp_res = compliance.compute_compliance_score(row)
            stress_res = stress.compute_stress_score(deltas)
            out_res = outcome.compute_outcome_score(row)
            env_res = env.compute_env_score(row)
            
            # NEW: Narrative Engine
            nar_score, nar_breakdown = narrative_engine.calculate_score(row)
            nar_status = narrative_engine.determine_status(row, nar_score)
            nar_analysis = narrative_engine.generate_narrative_analysis(row, nar_score, nar_breakdown, nar_status)

            results.append({
                "branch": branch_name,
                "year": int(row["year"]),
                "scores": {
                    "compliance": comp_res["score"],
                    "stress": stress_res["score"],
                    "outcome": out_res["score"],
                    "environment": env_res["score"]
                },
                "narrative": {
                    "status": nar_status,
                    "analysis": nar_analysis,
                    "score": nar_score,
                    "breakdown": nar_breakdown
                },
                "meta": {
                    "compliance_violations": comp_res["violations"],
                    "stress_flags": stress_res["flags"],
                    "outcome_details": out_res["details"],
                    "deltas": deltas
                }
            })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"error": f"Scoring Calculation Failed: {str(e)}"}
        
    return sanitize_for_json({
        "institution_id": institution_id,
        "branches": results
    })
