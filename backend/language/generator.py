from typing import Dict, Any, List
import re

def intent_classifier(query: str) -> str:
    query = query.lower()
    if "why" in query or "reason" in query or "rejected" in query:
        return "EXPLAIN_DECISION"
    if "improve" in query or "action" in query or "do" in query:
        return "IMPROVEMENT"
    if "strength" in query or "good" in query:
        return "STRENGTHS"
    return "GENERAL_SUMMARY"

def generate_chat_response(query: str, explanation_graph: Dict[str, Any]) -> str:
    """
    Translates the Explanation Graph into a natural language response.
    Strictly grounded. No external knowledge.
    """
    intent = intent_classifier(query)
    ex = explanation_graph["explanation"]
    decision = explanation_graph["decision"]
    
    if intent == "EXPLAIN_DECISION":
        if decision == "APPROVED":
            return "The institution is Approved based on strong compliance scores and stable historical trends."
        
        reasons = "\n- ".join(ex["weaknesses"])
        trace = "\n- ".join(ex["logic_trace"])
        return f" The decision is {decision} because:\n- {reasons}\n\nEvidence:\n- {trace}"

    elif intent == "IMPROVEMENT":
        actions = "\n- ".join(ex["required_actions"])
        if not actions:
            return "No critical actions required at this time. Focus on maintaining outcome improvements."
        return f"Required Actions to improve status:\n- {actions}"

    elif intent == "STRENGTHS":
        strengths = "\n- ".join(ex["strengths"])
        if not strengths:
            return "The institution meets basic baseline compliance."
        return f"Key Strengths identified:\n- {strengths}"

    else:
        # Default Summary
        return f"Current Status: {decision}. Confidence: {explanation_graph['confidence']*100}%.\n\nType 'Why?' to see reasons or 'Improve' for actions."
