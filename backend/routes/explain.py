from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.llm import explain_bug
from utils.detector import detect_language

router = APIRouter()

class ExplainRequest(BaseModel):
    error_text: str
    language: str = ""
    code: str = ""  # ✅ NEW

@router.post("/explain")
async def explain(req: ExplainRequest):
    if not req.error_text.strip():
        raise HTTPException(status_code=400, detail="No error text provided.")

    try:
        lang = req.language.strip() or detect_language(req.code or req.error_text)

        result = explain_bug(req.error_text, lang, req.code)  # ✅ pass code
        result["detected_language"] = lang

        return result

    except Exception as e:
        print("ERROR:", str(e))
        raise HTTPException(status_code=500, detail="Something went wrong. Please try again.")