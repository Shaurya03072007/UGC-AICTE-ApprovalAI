🏗️ FINAL SYSTEM ARCHITECTURE

AI-Assisted Regulatory Reasoning System for Academic Institutions

The core idea is simple but rare:

Separate facts, judgment, policy, and language — never let one layer leak into another.

If you remember only that, you’ll win.

1️⃣ Data Layer (Frozen, Sacred)
Purpose

Store institutional evidence, not opinions.

Inputs

Your CSVs (10-year branch-wise data)

One CSV per institution OR unified CSV with institution_id

Rules

❌ Never mutate raw data

❌ Never add “AI-generated” columns here

✅ Treat as immutable history

Output
/data/raw/
  └── institution_history.csv

This is what gives you credibility.

2️⃣ Snapshot & Delta Layer (Reality Extraction)
Purpose

Convert history → current institutional state

What it does

For each (institution, branch):

Take latest year as snapshot

Take previous year to compute deltas

Add missingness flags

Output (this is your main working table)
/data/derived/
  └── branch_snapshot.csv


Each row now answers:

“What does this branch look like right now, and where is it heading?”

This table feeds everything downstream.

3️⃣ Latent Scoring Layer (No ML yet)

This is where most teams fail. You won’t.

You compute four scores, explicitly:
A. Compliance Score (RULE-BASED)

Faculty ratio vs threshold

Lab capacity vs threshold

PhD ratio vs threshold

Deterministic. Explainable. Non-negotiable.

B. Stress Score (LOGIC + LIGHT LEARNING)

Negative deltas

Chronic borderline metrics

Inspection shocks

Answers: “Is this getting worse?”

C. Outcome Score (ML-ASSISTED)

Placement rate

Research output

Smoothed over noise

Answers: “Does this institution actually perform?”

D. Environment Score (SECONDARY)

Student life index

Stability indicators

Answers: “If fixed, will this stabilize?”

Output

A Risk Vector, not a label:

{
  "compliance": 0.82,
  "stress": 0.64,
  "outcome": 0.71,
  "environment": 0.88
}


This is the intellectual core of your system.

4️⃣ Decision Policy Layer (Human Rules, Not AI)
Purpose

Translate scores → regulatory decision

Logic (example)

If compliance < hard threshold → ❌ Rejected

Else if stress high OR outcome weak → ⚠️ Conditional

Else → ✅ Approved

Key rule

🚫 ML is not allowed to decide approvals.

Policy is explicit, editable, and auditable.

This makes reviewers relax.

5️⃣ Explanation Graph Layer (Your Secret Weapon)

This is what separates you from everyone else.

Purpose

Create a machine-readable reasoning artifact that explains:

What is good

What is bad

Why the decision happened

What can be improved

What would change the decision

Structure (example)
{
  "decision": "Conditional",
  "confidence": 0.76,
  "strengths": [...],
  "weaknesses": [...],
  "required_actions": [...],
  "optional_improvements": [...],
  "review_notes": [...]
}


This graph is:

deterministic

traceable

regulator-style

LLM-safe

Nothing is “invented” later.

6️⃣ Language Layer (LLM, Strictly Constrained)
Purpose

Turn structured reasoning → human-grade explanations

Two surfaces
A. Main Page (Static Report)

Final decision

Key strengths

Key weaknesses

Required actions

Confidence

Feels like an official inspection note.

B. Chatbot (Interactive Analyst)

Answers why questions

Explains branch-level issues

Simulates “what if” fixes

Never overrides decisions

Hard constraints

LLM sees only the explanation graph

LLM cannot decide or re-score

LLM cannot hallucinate metrics

LLM = translator, not thinker.

7️⃣ UI Layer (Authority > Flash)
Main Page

Decision badge

Confidence bar

Compliance heatmap

Action checklist

Minimal. Serious. Government-style.

Chatbot

“Why is this conditional?”

“What happens if we add 2 faculty?”

“Which branch is blocking approval?”

“What is already good here?”

This is where judges play with it.

8️⃣ Execution Order (This Matters)

If you build in this order, you will not fail:

✅ Snapshot + delta extractor

✅ Latent scoring functions

✅ Decision policy

✅ Explanation graph generator

✅ Static report

✅ Chatbot

(Optional) ML smoothing for outcomes

Do not skip ahead.