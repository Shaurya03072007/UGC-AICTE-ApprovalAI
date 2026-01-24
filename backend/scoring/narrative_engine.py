
import random

def calculate_score(row):
    """
    Returns a weighted score (0-100) and a breakdown of components.
    Works for both Pandas Series and Dicts.
    """
    # Helper to safely get value
    def get(key, default=0):
        try:
            val = row[key]
            if val is None: return default
            return val
        except:
            return default

    # 1. Faculty Health (30%)
    # - Faculty Ratio (target 0.066) -> Clean mapped 0-1
    f_ratio = get("faculty_ratio")
    phd_ratio = get("phd_ratio")
    
    f_ratio_score = min(f_ratio / 0.066, 1.2) # Update cap to 1.2x
    phd_score = min(phd_ratio / 0.30, 1.2)
    faculty_health = (f_ratio_score * 0.6 + phd_score * 0.4) * 30

    # 2. Infrastructure (20%)
    # - Lab per student (target 0.04)
    lab_per_student = get("lab_per_student")
    infra_score = min(lab_per_student / 0.04, 1.2) * 20

    # 3. Outcomes (30%)
    # - Placement (target 0.60)
    # - Research (target 10 papers)
    placement_rate = get("placement_rate")
    research_output = get("research_output")
    
    place_score = min(placement_rate / 0.60, 1.2)
    res_score = min(research_output / 10, 1.2)
    outcomes = (place_score * 0.7 + res_score * 0.3) * 30

    # 4. Student Happiness (20%)
    # - Student Life Index
    student_life_index = get("student_life_index")
    happiness = student_life_index * 20

    total_score = faculty_health + infra_score + outcomes + happiness
    
    return total_score, {
        "faculty": faculty_health,
        "infra": infra_score,
        "outcomes": outcomes,
        "happiness": happiness
    }

def identify_archetype(row, score):
    """
    Classifies the institution into a creative 'Archetype' based on its stats.
    Returns: (Archetype Name, Archetype Description)
    """
    f_ratio = row["faculty_ratio"]
    placement = row["placement_rate"]
    infra = row["lab_per_student"]
    life = row["student_life_index"]

    # 1. THE TITAN (High Score, Balanced)
    if score > 85 and placement > 0.8 and f_ratio > 0.08:
        return "The Titan", "A towering example of excellence. Strong in every category."

    # 2. THE GLASS CANNON (High Placement, Low Infra/Faculty)
    if placement > 0.75 and (f_ratio < 0.05 or infra < 0.03):
        return "The Glass Cannon", "You are firing powerful shots (great placements), but your foundation (faculty/infra) is cracking. Extremely dangerous mix."

    # 3. THE GHOST TOWN (High Infra, Low Activity/Faculty)
    if infra > 0.05 and (f_ratio < 0.06 or placement < 0.4):
        return "The Ghost Town", "Beautiful buildings, but where is the soul? You have the hardware but lack the software (faculty/vibrant culture)."

    # 4. THE CROWDED FACTORY (High Intake/Placement, Low Quality of Life)
    if placement > 0.6 and life < 0.5:
        return "The Crowded Factory", "You are churning out graduates like an assembly line, but the student experience is bleak and mechanical."

    # 5. THE SINKING SHIP (Low everything)
    if score < 50:
        return "The Sinking Ship", "Taking on water from all sides. Structural failure is imminent."

    # Default
    return "The Drifter", "Moving along without a clear direction. Not exceptional, but not failing yet."

def generate_narrative_analysis(row, total_score, breakdown, status):
    """
    Generates a 'Demon Slayer' level detailed, non-technical story.
    """
    parts = []
    
    def get(key):
        return row[key]

    # 1. The Opening (The "Archetype Reveal")
    archetype, description = identify_archetype(row, total_score)
    parts.append(f"**Archetype: {archetype}**.")
    parts.append(description)

    # 2. The Deep Dive (Strengths & Weaknesses)
    # Faculty
    f_ratio = get("faculty_ratio")
    if f_ratio < 0.05:
        parts.append("Your faculty situation is critical. Imagine a hospital with too many patients and not enough doctors—mistakes happen, and people get neglected. That is your classroom right now.")
    elif f_ratio > 0.07:
        parts.append("Your greatest asset is your people. The classrooms are well-staffed, allowing for real mentorship.")

    # Outcomes
    placement = get("placement_rate")
    if placement > 0.85:
        parts.append("Your output is undeniable. The industry is snatching up your graduates instantly.")
    elif placement < 0.4:
        parts.append("The end product is struggling. Students are graduating without a clear future, which suggests the curriculum might be disconnected from reality.")

    # Campus Life
    life = get("student_life_index")
    if life < 0.4:
        parts.append("The campus feels sterile. Without a vibrant student life, you are just a certification center, not a place of growth.")
    
    # 3. The "Instruction" (Future Path)
    if status == "Conditional":
        if archetype == "The Glass Cannon":
            parts.append("Prioritize hiring immediately. Your reputation saves you now, but one bad year could shatter everything.")
        elif archetype == "The Ghost Town":
            parts.append("Aggressively recruit better faculty and focus on industry connections. You have the facilities; now fill them with talent.")
        else:
            parts.append("Focus on stabilization. Stop growing and start consolidating.")
            
    elif status == "Rejected":
        parts.append("Immediate intervention is required. This is a complete system reboot scenario.")

    return " ".join(parts)

def determine_status(row, total_score):
    # Check Critical Red Flags (Must-haves)
    red_flags = 0
    if row["faculty_ratio"] < 0.045: red_flags += 1 # Critical shortage
    if row["placement_rate"] < 0.20: red_flags += 1 # Critical failure
    if row["lab_per_student"] < 0.02: red_flags += 1 # No equipment

    # Decision Thresholds
    status = "Rejected"
    if total_score > 80 and red_flags == 0:
        status = "Approved"
    elif total_score > 60 and red_flags <= 1:
        status = "Conditional"
    else:
        status = "Rejected"
    
    return status

