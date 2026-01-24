from fastapi import APIRouter, Depends, HTTPException
from backend.auth import monitor
from backend.database import models
from backend.ai import rag_engine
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
    Uses Semantic Search (RAG) to retrieve the narrative analysis.
    """
    
    # Access Control
    if user.role == models.Role.INSTITUTION:
        if user.institution_id != request.institution_id:
            raise HTTPException(status_code=403, detail="Unauthorized.")
            
    try:
        # 1. Get/Init the RAG Engine for this institution
        # This will load the CSV and build vectors if not cached
        engine = rag_engine.get_engine(request.institution_id)
        
        
        # 2. Query the Brain
        response_text = engine.query(request.query, user_id=user.id)
        
        
        return {
            "response": response_text,
            "grounding": "Semantic RAG v1.0 (Local CPU)"
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        return {
            "response": f"I'm having trouble accessing the archives: {str(e)}",
            "grounding": "Error Log"
        }

from fastapi.responses import StreamingResponse

@router.post("/stream")
def interact_stream(
    request: ChatRequest,
    user: models.User = Depends(monitor.get_current_user)
):
    """
    Streaming Chat Endpoint.
    """
    engine = rag_engine.get_engine(request.institution_id)
    
    def event_generator():
        for token in engine.query_stream(request.query, user_id=user.id):
             yield token

    return StreamingResponse(event_generator(), media_type="text/event-stream")
