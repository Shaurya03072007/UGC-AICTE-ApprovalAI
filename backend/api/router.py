from fastapi import APIRouter
from backend.api import institutions
from backend.api import chat
from backend.api import authority
from backend.api import complaints

router = APIRouter()
router.include_router(institutions.router)
router.include_router(chat.router)
router.include_router(authority.router)
router.include_router(complaints.router)
