import { useState } from "react";

const LANGUAGES = [
  { value: "", label: "Auto-detect" },
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "java", label: "Java" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "cpp", label: "C++" },
];

export default function ErrorInput({ onSubmit, loading }) {
  const [text, setText] = useState("");
  const [code, setCode] = useState("");
  const [lang, setLang] = useState("");

  function handleSubmit() {
    if (!text.trim()) {
      alert("Please enter an error");
      return;
    }
    onSubmit(text, lang, code); // ✅ pass code
  }

  return (
    <div className="input-shell">
      <label className="field-label">Error message / stack trace</label>
      <textarea
        rows={6}
        placeholder="Paste your error message or stack trace..."
        value={text}
        onChange={e => setText(e.target.value)}
        className="input-textarea"
      />

      <label className="field-label">Code snippet</label>
      <textarea
        rows={10}
        placeholder="Paste your code here (recommended for accurate fix)..."
        value={code}
        onChange={e => setCode(e.target.value)}
        className="input-textarea"
      />

      <div className="action-row">
        <select value={lang} onChange={e => setLang(e.target.value)} className="language-select">
          {LANGUAGES.map(l => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>

        <button onClick={handleSubmit} disabled={loading} className="primary-btn">
          {loading ? "Analyzing..." : "Debug this code"}
        </button>

        {(text || code) && (
          <button onClick={() => { setText(""); setCode(""); }} className="secondary-btn">
            Clear
          </button>
        )}
      </div>
    </div>
  );
}