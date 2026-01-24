import os
import sys
import random

# Ensure we can import backend modules
# Assuming we run this from the project root (geethanjali_hackathon)
# e.g., python -m backend.generate_bulk_data
# But just in case, let's fix path
sys.path.append(os.getcwd())

from dataset_simulaton import simulate_institution

def generate_bulk():
    output_dir = "backend/data/bulk_raw"
    os.makedirs(output_dir, exist_ok=True)
    
    inst_count = 1
    
    # 1. Structured (20 per category * 5 categories = 100)
    archetypes = {
        "Elite":     {"faculty": 0.9, "lab": 0.9, "outcome": 0.9},
        "Excellent": {"faculty": 0.6, "lab": 0.6, "outcome": 0.6},
        "Good":      {"faculty": 0.3, "lab": 0.3, "outcome": 0.3},
        "Average":   {"faculty": 0.0, "lab": 0.0, "outcome": 0.0},
        "Worst":     {"faculty": -0.9, "lab": -0.9, "outcome": -0.9},
    }
    
    categories = ["Elite", "Excellent", "Good", "Average", "Worst"]
    print(f"\n[1] Generating 100 Categorized Institutions (20 per category)...")
    
    for cat_name in categories:
        # Create Subdirectory
        cat_dir = os.path.join(output_dir, cat_name)
        os.makedirs(cat_dir, exist_ok=True)
        
        params = archetypes[cat_name]
        print(f"  -> Generating 20 '{cat_name}' institutions into '{cat_dir}'...")
        
        for _ in range(20):
            inst_id = f"institution{inst_count}"
            
            df = simulate_institution(
                inst_id,
                faculty_temp=params["faculty"],
                lab_temp=params["lab"],
                outcome_temp=params["outcome"],
                clean_data=True
            )
            # Save to Subdirectory
            df.to_csv(os.path.join(cat_dir, f"{inst_id}.csv"), index=False)
            inst_count += 1
            
    # 2. Random 100 (Miscellaneous)
    print(f"\n[2] Generating 100 Miscellaneous Institutions...")
    misc_dir = os.path.join(output_dir, "Miscellaneous")
    os.makedirs(misc_dir, exist_ok=True)
    
    start_misc = inst_count
    end_misc = start_misc + 99
    
    for i in range(start_misc, end_misc + 1):
        inst_id = f"institution{i}"
        
        # Random mix
        f_temp = random.uniform(-1.0, 1.0)
        l_temp = random.uniform(-1.0, 1.0)
        o_temp = random.uniform(-1.0, 1.0)
        
        df = simulate_institution(
            inst_id,
            faculty_temp=f_temp,
            lab_temp=l_temp,
            outcome_temp=o_temp,
            clean_data=True
        )
        # Save to Miscellaneous Subdirectory
        df.to_csv(os.path.join(misc_dir, f"{inst_id}.csv"), index=False)
        inst_count += 1
        
    print(f"\n[SUCCESS] Generated {inst_count - 1} CSV files in '{output_dir}' organized by folder.")


if __name__ == "__main__":
    generate_bulk()
