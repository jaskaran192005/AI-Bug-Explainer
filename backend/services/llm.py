import os
import ast
from difflib import SequenceMatcher
from typing import Any
from groq import Groq
from dotenv import load_dotenv
from utils.parser import safe_parse

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are an expert software debugger.

Rules:
- If code is provided, analyze THAT exact code
- Identify the exact issue in the code
- Fix the code directly (do NOT give generic examples)
- If no code is provided, give a general example fix
- Ensure fixed_code is complete and correct
- Always use the same language as the input code.
- Be precise. Prefer changing only the minimum required lines.

You must return ONLY a valid JSON object with this structure:

{
  "plain_explanation": "What the error means in plain English. No jargon. 2-3 sentences max.",
  "root_cause": "The single most likely reason this error happened. 1-2 sentences.",
  "fix_explanation": "How to fix it, explained clearly. 2-3 sentences.",
  "fixed_code": "The corrected code snippet only.",
  "original_code": "The original broken code from the input, if present. Otherwise empty string.",
  "common_mistakes": ["Short mistake 1", "Short mistake 2", "Short mistake 3"],
  "suggested_fixes": ["Concrete fix step 1", "Concrete fix step 2", "Concrete fix step 3"]
}

Return ONLY JSON. No markdown. No extra text.
"""


def validate_fixed_code(code: str, language: str) -> tuple[bool, str | None]:
    if not code or len(code.strip()) < 5:
        return False, "Empty or too short"

    if language == "python":
        try:
            ast.parse(code)
        except SyntaxError as exc:
            return False, f"Python syntax error: {str(exc)}"

    return True, None


def _build_line_highlights(original_code: str, fixed_code: str) -> list[dict[str, Any]]:
    original_lines = original_code.splitlines()
    fixed_lines = fixed_code.splitlines()
    matcher = SequenceMatcher(a=original_lines, b=fixed_lines)
    highlights: list[dict[str, Any]] = []

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        highlights.append(
            {
                "change_type": tag,
                "original_start_line": i1 + 1 if i2 > i1 else None,
                "original_end_line": i2 if i2 > i1 else None,
                "updated_start_line": j1 + 1 if j2 > j1 else None,
                "updated_end_line": j2 if j2 > j1 else None,
                "original_snippet": "\n".join(original_lines[i1:i2]),
                "updated_snippet": "\n".join(fixed_lines[j1:j2]),
            }
        )

    return highlights


def _compute_confidence_score(error_text: str, original_code: str, fixed_code: str, line_highlights: list[dict[str, Any]]) -> int:
    score = 45
    if error_text.strip():
        score += 10
    if original_code.strip():
        score += 15
    if fixed_code.strip():
        score += 15
    if line_highlights:
        score += 10
    if original_code.strip() and fixed_code.strip() and original_code.strip() != fixed_code.strip():
        score += 5
    return min(score, 99)


def explain_bug(error_text: str, language: str, code: str = "") -> dict:
    user_content = f"""
Language: {language}

Error:
{error_text}

Code:
{code if code else "No code provided"}
"""

    parsed: dict[str, Any] = {}
    llm_errors: list[str] = []
    for _ in range(2):
        try:
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                temperature=0.15,
                max_tokens=1800,
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_content},
                ],
            )
            raw = response.choices[0].message.content
            if raw is None:
                raise ValueError("Response content is None")
            parsed = safe_parse(raw)
            is_valid, _ = validate_fixed_code(parsed.get("fixed_code", ""), language)
            if is_valid:
                break
        except Exception as e:
            llm_errors.append(str(e))

    original_code = (parsed.get("original_code") or code or "").rstrip()
    fixed_code = (parsed.get("fixed_code") or "").rstrip()
    line_highlights = _build_line_highlights(original_code, fixed_code) if original_code and fixed_code else []
    confidence_score = _compute_confidence_score(error_text, original_code, fixed_code, line_highlights)

    parsed["original_code"] = original_code
    parsed["fixed_code"] = fixed_code
    parsed["line_highlights"] = line_highlights
    parsed["confidence_score"] = confidence_score
    parsed["suggested_fixes"] = parsed.get("suggested_fixes", [])[:5]
    parsed["common_mistakes"] = parsed.get("common_mistakes", [])[:5]

    if not parsed.get("plain_explanation"):
        parsed["plain_explanation"] = "The error indicates the code flow does not match expected syntax or runtime behavior."
    if not parsed.get("root_cause"):
        parsed["root_cause"] = "The current implementation likely violates language/runtime rules shown in the error."
    if not parsed.get("fix_explanation"):
        parsed["fix_explanation"] = "Apply the corrected code and re-run the program to verify the issue is resolved."
    if not parsed["suggested_fixes"]:
        parsed["suggested_fixes"] = [
            "Compare the failing line with the updated line highlights.",
            "Apply the fixed code and re-run the exact failing input.",
            "Add a regression test for this error scenario.",
        ]

    if not parsed.get("fixed_code") and llm_errors:
        raise RuntimeError(f"LLM request failed: {llm_errors[-1]}")

    return parsed