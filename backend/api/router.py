from fastapi import APIRouter
from backend.api import institutions
from backend.api import chat
from backend.api import authority
from backend.api import complaints
from backend.ingestion import router as ingestion_router

router = APIRouter()
router.include_router(institutions.router)
router.include_router(chat.router)
router.include_router(authority.router)
router.include_router(complaints.router)
router.include_router(ingestion_router.router)
