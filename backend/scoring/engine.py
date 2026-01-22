from typing import List, Dict, Any
from backend.scoring import snapshot, compliance, stress, outcome, env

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
    
    for _, row in latest_data_df.iterrows():
        branch_name = row["branch"]
        
        # Calculate Deltas
        deltas = snapshot.calculate_deltas(row, history_df)
        
        # Compute 4 Latent Scores
        comp_res = compliance.compute_compliance_score(row)
        stress_res = stress.compute_stress_score(deltas)
        out_res = outcome.compute_outcome_score(row)
        env_res = env.compute_env_score(row)
        
        results.append({
            "branch": branch_name,
            "year": int(row["year"]),
            "scores": {
                "compliance": comp_res["score"],
                "stress": stress_res["score"],
                "outcome": out_res["score"],
                "environment": env_res["score"]
            },
            "meta": {
                "compliance_violations": comp_res["violations"],
                "stress_flags": stress_res["flags"],
                "outcome_details": out_res["details"],
                "deltas": deltas
            }
        })
        
    return {
        "institution_id": institution_id,
        "branches": results
    }
