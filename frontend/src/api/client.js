const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || "";

export async function explainBug(errorText, language = "", code = "") {
  const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/explain` : "/api/explain";
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      error_text: errorText,
      language,
      code,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Server error. Please try again.");
  }

  return res.json();
}