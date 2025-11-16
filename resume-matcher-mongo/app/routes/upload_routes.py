from fastapi import APIRouter, UploadFile, File, HTTPException
from app.config import db
from app.services.pdf_service import extract_text_from_pdf

router = APIRouter()

@router.post("/upload-requirement")
async def upload_requirement(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files allowed")
    content = await file.read()
    text = extract_text_from_pdf(content)
    await db.requirements.delete_many({})
    await db.requirements.insert_one({"filename": file.filename, "text": text})
    return {"message": "Requirement uploaded", "filename": file.filename}

@router.post("/upload-resumes")
async def upload_resumes(files: list[UploadFile] = File(...)):
    count = 0
    for file in files:
        if not file.filename.endswith(".pdf"):
            continue
        content = await file.read()
        text = extract_text_from_pdf(content)
        await db.resumes.insert_one({"filename": file.filename, "text": text})
        count += 1
    return {"message": f"{count} resumes uploaded successfully"}
