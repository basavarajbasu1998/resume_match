from fastapi import APIRouter
from app.config import db

router = APIRouter()

@router.delete("/reset")
async def reset_data():
    await db.requirements.delete_many({})
    await db.resumes.delete_many({})
    return {"message": "All data cleared successfully"}
