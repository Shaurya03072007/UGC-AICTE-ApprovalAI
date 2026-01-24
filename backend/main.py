from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import sys

# FIX: Allow running `uvicorn main:app` from inside the backend directory
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load env vars
load_dotenv()

app = FastAPI(
    title="Regulatory Decision-Support System",
    description="Automated governance and compliance scoring system.",
    version="1.0.0"
)

from backend.database.db import init_db

@app.on_event("startup")
def on_startup():
    init_db()

from backend.auth import router as auth_router
from backend.api import admin as admin_router

from backend.api import router as api_router
from backend.api import appeals as appeals_router # New
from backend.api import authority as authority_router

app.include_router(auth_router.router, prefix="/auth", tags=["Auth"])
app.include_router(admin_router.router)
app.include_router(authority_router.router) # Registers /authority/queue etc.

app.include_router(api_router.router, prefix="/api", tags=["API"])
app.include_router(appeals_router.router, prefix="/api/appeals", tags=["Appeals"]) # New

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "active", "system": "Regulatory Decision-Support"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
