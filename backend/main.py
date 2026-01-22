from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import sys
import logging

# FIX: Allow running `uvicorn main:app` from inside the backend directory
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Load env vars
load_dotenv()

app = FastAPI(
    title="Regulatory Decision-Support System",
    description="Automated governance and compliance scoring system.",
    version="1.0.0"
)

# Global Error Handler
@app.middleware("http")
async def global_exception_handler(request: Request, call_next):
    try:
        response = await call_next(request)
        return response
    except Exception as e:
        # In production, we'd log this securely
        logging.error(f"Global Exception: {str(e)}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal Server Error. Please contact support."}
        )

from backend.database.db import init_db

@app.on_event("startup")
def on_startup():
    init_db()

from backend.auth import router as auth_router
from backend.ingestion import router as ingestion_router
from backend.api import router as api_router

app.include_router(auth_router.router, prefix="/auth", tags=["Auth"])
app.include_router(ingestion_router.router, prefix="/ingest", tags=["Ingestion"])
app.include_router(api_router.router, prefix="/api", tags=["API"])

# CORS Setup
origins = [
    "http://localhost:5173", # Vite default
    "http://localhost:5174", # Vite fallback port
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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
