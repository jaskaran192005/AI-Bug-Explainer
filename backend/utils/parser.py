import json
import re

def safe_parse(text: str) -> dict:
    # strip markdown code fences if model wraps output
    cleaned = re.sub(r"```json|```", "", text).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return {
            "plain_explanation": "The AI returned an unreadable response. Please try again.",
            "root_cause": "",
            "fix_explanation": "",
            "fixed_code": "",
            "original_code": "",
            "common_mistakes": [],
            "suggested_fixes": [],
            "line_highlights": [],
            "confidence_score": 0,
        }