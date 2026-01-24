import numpy as np
import pandas as pd
import random
import sys
import os

# Allow importing from backend
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend.scoring import narrative_engine

# GLOBAL SEEDS (reproducibility = seriousness)
np.random.seed(42)
random.seed(42)

# CONFIGURATION
YEARS = list(range(2005, 2025))   # 10-year history
BRANCHES = ["CSE", "ECE", "ME", "CE"]

# Regulatory thresholds (simplified but realistic)
THRESHOLDS = {
    "faculty_ratio": 1 / 15,    # 0.066
    "phd_ratio": 0.30,          # 30%
    "lab_per_student": 1 / 25,  # 0.04
    "placement_rate": 0.50      # 50%
}

# Branch templates (domain knowledge)
BRANCH_CONFIG = {
    "CSE": {"intake": (60, 180), "labs": (3, 6)},
    "ECE": {"intake": (60, 120), "labs": (3, 5)},
    "ME":  {"intake": (60, 120), "labs": (4, 7)},
    "CE":  {"intake": (60, 120), "labs": (3, 5)}
}

# UTILITY FUNCTIONS
def bounded(val, low, high):
    return max(low, min(high, val))

def temp_shift(base, temp, spread):
    """Institution DNA influence"""
    # High temp = Positive shift, Low temp = Negative shift
    return base + temp * spread + random.uniform(-spread * 0.1, spread * 0.1)

def slow_drift(value, low, high, step=0.03):
    """Real institutions change slowly"""
    value += random.uniform(-step, step)
    return bounded(value, low, high)

# MAIN SIMULATOR
def simulate_institution(
    institution_id,
    faculty_temp=0.0,
    lab_temp=0.0,
    outcome_temp=0.0,
    inspection_pressure=False,
    clean_data=True # New Flag: No missing data 
):
    """
    faculty_temp  : hiring quality & stability (-1.0 to 1.0)
    lab_temp      : infrastructure investment (-1.0 to 1.0)
    outcome_temp  : placements, research culture (-1.0 to 1.0)
    inspection_pressure : simulates regulator scrutiny years
    clean_data    : If True, ensures no missing values (NaNs)
    """

    records = []

    for branch in BRANCHES:
        cfg = BRANCH_CONFIG[branch]

        # BASELINE STATE
        intake = random.randint(*cfg["intake"])

        # Init Faculty (Base ratio 1:18 is FAIL, 1:15 is PASS)
        # We start LOW so you NEED positive temp to pass
        faculty = int(temp_shift(intake / 18, faculty_temp, 5)) 
        faculty = max(3, faculty)

        # Init PhD (Base 30% is Borderline)
        phd_ratio = bounded(
            temp_shift(0.25, faculty_temp, 0.25),
            0.05, 0.95
        )

        # Init Labs
        labs = int(temp_shift(random.randint(*cfg["labs"]), lab_temp, 2))
        labs = bounded(labs, 1, 10)

        # Init Placement (Base 40% is FAIL)
        placement = bounded(
            temp_shift(0.40, outcome_temp, 0.40),
            0.1, 0.99
        )

        # Init Research
        research = max(0, int(temp_shift(5, outcome_temp, 15)))

        # STUDENT LIFE BASELINES
        campus_ambience = bounded(0.5 + lab_temp * 0.4, 0.1, 0.98)
        sports_facility = bounded(0.5 + lab_temp * 0.4, 0.1, 0.98)
        club_activity = bounded(0.4 + outcome_temp * 0.5, 0.1, 0.98)
        hostel_quality = bounded(0.4 + lab_temp * 0.4, 0.1, 0.98)
        daily_facility = bounded(0.5 + lab_temp * 0.3, 0.1, 0.98)

        # YEARLY EVOLUTION
        for year in YEARS:

            # Drift (Simulate organic growth/decline)
            faculty += random.choice([0, 0, 1]) if faculty_temp > 0.3 else random.choice([-1, 0, 0])
            labs += random.choice([0, 1]) if lab_temp > 0.6 else 0
            
            research += random.choice([-1, 0, 1])
            if outcome_temp > 0.6: research += 2

            faculty = max(3, faculty)
            labs = bounded(labs, 1, 15)
            research = max(0, research)

            placement = bounded(
                placement + random.uniform(-0.03, 0.05) if outcome_temp > 0.3 else random.uniform(-0.08, 0.01),
                0.10, 0.99
            )

            # Student life slow drift
            campus_ambience = slow_drift(campus_ambience, 0.1, 0.99)
            sports_facility = slow_drift(sports_facility, 0.1, 0.99)
            club_activity = slow_drift(club_activity, 0.1, 0.99)
            hostel_quality = slow_drift(hostel_quality, 0.1, 0.99)
            daily_facility = slow_drift(daily_facility, 0.1, 0.99)

            # Regulatory shock (inspection pressure)
            if inspection_pressure and year in [2018, 2022]:
                faculty += 1
                labs = min(labs + 1, 12)

            # Derived metrics
            # 1. Faculty Ratio
            faculty_ratio = faculty / intake
            
            # 2. Lab Capacity
            lab_capacity = labs * random.randint(25, 45) # Approx 30 students per lab
            # FIX: Threshold 0.04 (1/25) is clearly about LAB COUNT per student, not Capacity
            # Previous logic used capacity which resulted in ~1.0 score (Massive Pass)
            lab_per_student = labs / intake

            student_life_index = np.mean([
                campus_ambience,
                sports_facility,
                club_activity,
                hostel_quality,
                daily_facility
            ])

            row = {
                "institution_id": institution_id,
                "branch": branch,
                "year": year,

                # Academic & Infra
                "sanctioned_intake": intake,
                "faculty_count": faculty,
                "phd_ratio": round(phd_ratio, 2),
                "lab_count": labs,
                "lab_capacity": lab_capacity,

                # Outcomes
                "placement_rate": round(placement, 2),
                "research_output": research,

                # Compliance metrics (pre-calculated for convenience)
                "faculty_ratio": round(faculty_ratio, 3),
                "lab_per_student": round(lab_per_student, 3),

                # Student life
                "campus_ambience_score": round(campus_ambience, 2),
                "sports_facility_score": round(sports_facility, 2),
                "student_club_activity": round(club_activity, 2),
                "hostel_quality_score": round(hostel_quality, 2),
                "daily_facility_score": round(daily_facility, 2),
                "student_life_index": round(student_life_index, 2)
            }

            # Missing data realism - SKIPPED IF CLEAN_DATA IS TRUE
            if not clean_data:
                if random.random() < 0.05:
                    row["research_output"] = np.nan
                if random.random() < 0.05:
                    row["placement_rate"] = np.nan

            # USE SHARED ENGINE
            score, breakdown = narrative_engine.calculate_score(row)
            status = narrative_engine.determine_status(row, score)
            analysis = narrative_engine.generate_narrative_analysis(row, score, breakdown, status)

            row["approval_outcome"] = status
            row["detailed_analysis"] = analysis
            row["compliance_score"] = int(score)
            records.append(row)

    return pd.DataFrame(records)

if __name__ == "__main__":
    # EXAMPLE: GENERATE WOW DATASET (Top Notch)
    print("Generating 'Elite' Institution Data...")
    
    elite_institution = simulate_institution(
        institution_id="INSTITUTION1",
        faculty_temp=-0.2,     # Faculty leaving
        lab_temp=-0.1,         # Aging labs
        outcome_temp=-0.3,     # Placements dropping
        inspection_pressure=True,
        clean_data=True       # NO MISSING VALUES
    )

    filename = "2_INSTITUTION_10_years.csv"
    elite_institution.to_csv(filename, index=False)
    print(f"Dataset generated successfully: {filename}")
    print("Stats Preview:")
    print(elite_institution.groupby("branch")[["placement_rate", "faculty_ratio", "approval_outcome"]].tail(1))
