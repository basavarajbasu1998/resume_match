from pydantic import BaseModel
from typing import List

class MatchResult(BaseModel):
    resume_name: str
    match_score: float

class MatchResponse(BaseModel):
    total_resumes: int
    results: List[MatchResult]
