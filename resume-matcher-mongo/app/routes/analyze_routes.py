from fastapi import APIRouter, HTTPException
from app.config import db
from app.services.match_service import calculate_similarity
from app.models import MatchResult, MatchResponse

router = APIRouter()

@router.get("/analyze", response_model=MatchResponse)
async def analyze_resumes():
    req = await db.requirements.find_one()
    if not req:
        raise HTTPException(status_code=400, detail="No requirement uploaded")
    resumes = await db.resumes.find().to_list(None)
    if not resumes:
        raise HTTPException(status_code=400, detail="No resumes uploaded")
    results = []
    for res in resumes:
        score = calculate_similarity(req["text"], res["text"])
        results.append(MatchResult(resume_name=res["filename"], match_score=score))
    results.sort(key=lambda x: x.match_score, reverse=True)
    return MatchResponse(total_resumes=len(results), results=results)

@router.get("/status")
async def status():
    req_count = await db.requirements.count_documents({})
    res_count = await db.resumes.count_documents({})
    return {"requirement_uploaded": req_count>0, "resumes_uploaded": res_count}
