LANG_SIGNATURES = {
    "python":     ["Traceback (most recent call last)", "SyntaxError", "IndentationError", "NameError", ".py", "def ", "import "],
    "javascript": ["TypeError", "ReferenceError", "at Object.", ".js", "undefined is not", "Cannot read properties", "SyntaxError: Unexpected"],
    "typescript": [".ts", "TS2", "Type '", "is not assignable", "Property '"],
    "java":       ["Exception in thread", "at com.", "java.lang", "NullPointerException", ".java", "ClassNotFoundException"],
    "rust":       ["error[E", "the trait", "cannot borrow", "expected `", "mismatched types"],
    "go":         ["goroutine", "panic:", "undefined:", "go build", "cannot use"],
    "cpp":        ["segmentation fault", "undefined reference", "std::", "error: expected", "warning:"],
}

def detect_language(text: str) -> str:
    lowered = text.lower()
    scores = {lang: 0 for lang in LANG_SIGNATURES}

    for language, signatures in LANG_SIGNATURES.items():
        for signature in signatures:
            if signature.lower() in lowered:
                scores[language] += 1

    detected = max(scores, key=scores.get)
    if scores[detected] > 0:
        return detected

    if "def " in text:
        return "python"
    if "console.log" in text or "let " in text or "const " in text:
        return "javascript"
    if "public class" in text:
        return "java"
    return "unknown"