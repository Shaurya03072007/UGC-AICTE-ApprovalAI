from fastapi import APIRouter, Depends, HTTPException, Body
from backend.auth import monitor
from backend.database import models
from backend.scoring import engine
from backend.policy import rules
from backend.explanation import graph
from backend.language import generator
from pydantic import BaseModel

router = APIRouter(prefix="/chat", tags=["Chatbot"])

class ChatRequest(BaseModel):
    institution_id: str
    query: str

@router.post("/message")
def chat_with_regulator(
    request: ChatRequest,
    user: models.User = Depends(monitor.get_current_user)
):
    """
    Chatbot endpoint.
    1. Re-calculates (or fetches cached) explanation graph.
    2. Passes to Generator.
    """
    
    # Access Control
    if user.role == models.UserRole.INSTITUTION:
        if user.institution_id != request.institution_id:
            raise HTTPException(status_code=403, detail="Unauthorized.")
            
    # Load Context (The Graph)
    # Optimization: In prod, cache this. Here, we re-compute.
    scored_data = engine.score_institution(request.institution_id)
    if "error" in scored_data:
        raise HTTPException(status_code=404, detail="Institution data unavailable.")
    
    policy_result = rules.evaluate_institution(scored_data)
    explanation_graph = graph.generate_explanation_graph(policy_result)
    
    # Generate Answer
    response_text = generator.generate_chat_response(request.query, explanation_graph)
    
    return {
        "response": response_text,
        "grounding": "ExplanationGraph v1.0"
    }
