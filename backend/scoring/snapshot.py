import pandas as pd
import numpy as np
from backend.ingestion import storage

def load_institution_data(institution_id: str):
    """
    Loads appropriate data for scoring.
    Returns:
        - latest_data (DataFrame): Rows for the most recent year.
        - history_data (DataFrame): Full history for delta calculation.
    """
    file_path = storage.get_latest_file(institution_id)
    if not file_path:
        raise ValueError(f"No data found for institution {institution_id}")
        
    df = pd.read_csv(file_path)
    
    # Ensure sorted by year
    df = df.sort_values(by="year")
    
    latest_year = df["year"].max()
    latest_data = df[df["year"] == latest_year].copy()
    
    return latest_data, df

def calculate_deltas(latest_row, historical_df):
    """
    Calculates year-over-year change for key metrics.
    """
    branch = latest_row["branch"]
    current_year = latest_row["year"]
    
    # Get previous year
    prev_row = historical_df[
        (historical_df["branch"] == branch) & 
        (historical_df["year"] == current_year - 1)
    ]
    
    deltas = {}
    metrics = ["faculty_count", "placement_rate", "phd_ratio"]
    
    if len(prev_row) == 0:
        # No history
        for m in metrics:
            deltas[f"{m}_delta"] = 0.0
        return deltas
        
    prev_row = prev_row.iloc[0]
    
    for m in metrics:
        curr_val = float(latest_row.get(m, 0) or 0)
        prev_val = float(prev_row.get(m, 0) or 0)
        
        # Simple difference
        deltas[f"{m}_delta"] = curr_val - prev_val
        
    return deltas
