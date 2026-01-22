import numpy as np
import pandas as pd
import random

# GLOBAL SEEDS (reproducibility = seriousness)
np.random.seed(42)
random.seed(42)

# CONFIGURATION
YEARS = list(range(2015, 2025))   # 10-year history
BRANCHES = ["CSE", "ECE", "ME", "CE"]

# Regulatory thresholds (simplified but realistic)
THRESHOLDS = {
    "faculty_ratio": 1 / 15,
    "phd_ratio": 0.30,
    "lab_per_student": 1 / 25,
    "placement_rate": 0.50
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
    return base + temp * spread + random.uniform(-spread * 0.2, spread * 0.2)

def slow_drift(value, low, high, step=0.03):
    """Real institutions change slowly"""
    value += random.uniform(-step, step)
    return bounded(value, low, high)

# REGULATORY DECISION LOGIC
def approval_logic(row):
    fails = 0

    if row["faculty_ratio"] < THRESHOLDS["faculty_ratio"]:
        fails += 1
    if row["phd_ratio"] < THRESHOLDS["phd_ratio"]:
        fails += 1
    if row["lab_per_student"] < THRESHOLDS["lab_per_student"]:
        fails += 1
    if row["placement_rate"] < THRESHOLDS["placement_rate"]:
        fails += 1

    # Human inconsistency factor
    noise = random.random()

    if fails >= 2:
        return "Rejected"
    elif fails == 1:
        return "Conditional" if noise > 0.2 else "Rejected"
    else:
        return "Approved" if noise > 0.1 else "Conditional"

# MAIN SIMULATOR
def simulate_institution(
    institution_id,
    faculty_temp=0.0,
    lab_temp=0.0,
    outcome_temp=0.0,
    inspection_pressure=False
):
    """
    faculty_temp  : hiring quality & stability
    lab_temp      : infrastructure investment
    outcome_temp  : placements, research culture
    inspection_pressure : simulates regulator scrutiny years
    """

    records = []

    for branch in BRANCHES:
        cfg = BRANCH_CONFIG[branch]

        # BASELINE STATE
        intake = random.randint(*cfg["intake"])

        faculty = int(temp_shift(intake / 15, faculty_temp, 3))
        faculty = max(5, faculty)

        phd_ratio = bounded(
            temp_shift(0.35, faculty_temp, 0.15),
            0.1, 0.8
        )

        labs = int(temp_shift(random.randint(*cfg["labs"]), lab_temp, 2))
        labs = bounded(labs, 2, 8)

        placement = bounded(
            temp_shift(0.6, outcome_temp, 0.25),
            0.3, 0.95
        )

        research = max(0, int(temp_shift(10, outcome_temp, 8)))

        # STUDENT LIFE BASELINES
        campus_ambience = bounded(0.5 + lab_temp * 0.3, 0.1, 0.95)
        sports_facility = bounded(0.5 + lab_temp * 0.4, 0.1, 0.95)
        club_activity = bounded(0.4 + outcome_temp * 0.4, 0.1, 0.95)
        hostel_quality = bounded(0.45 + lab_temp * 0.3, 0.1, 0.95)
        daily_facility = bounded(0.5 + lab_temp * 0.2, 0.1, 0.95)

        # YEARLY EVOLUTION
        for year in YEARS:

            # Drift
            faculty += random.choice([-1, 0, 1])
            labs += random.choice([-1, 0, 1])
            research += random.choice([-1, 0, 1])

            faculty = max(5, faculty)
            labs = bounded(labs, 2, 8)
            research = max(0, research)

            placement = bounded(
                placement + random.uniform(-0.03, 0.03),
                0.3, 0.95
            )

            # Student life slow drift
            campus_ambience = slow_drift(campus_ambience, 0.1, 0.95)
            sports_facility = slow_drift(sports_facility, 0.1, 0.95)
            club_activity = slow_drift(club_activity, 0.1, 0.95)
            hostel_quality = slow_drift(hostel_quality, 0.1, 0.95)
            daily_facility = slow_drift(daily_facility, 0.1, 0.95)

            # Regulatory shock (inspection pressure)
            if inspection_pressure and year in [2018, 2022]:
                faculty += 1
                labs += 1

            # Derived metrics
            faculty_ratio = faculty / intake
            lab_capacity = labs * random.randint(20, 40)
            lab_per_student = lab_capacity / intake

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

                # Compliance metrics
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

            # Missing data realism
            if random.random() < 0.1:
                row["research_output"] = np.nan
            if random.random() < 0.1:
                row["placement_rate"] = np.nan

            row["approval_outcome"] = approval_logic(row)
            records.append(row)

    return pd.DataFrame(records)

# EXAMPLE: GENERATE WOW DATASET
elite_institution = simulate_institution(
    institution_id="INSTITUTION1",
    faculty_temp=0.9,
    lab_temp=0.9,
    outcome_temp=0.9,
    inspection_pressure=True
)

elite_institution.to_csv("INSTITUTION_10_years.csv", index=False)
print("Dataset generated: INST_ELITE_WOW_10_years.csv")
