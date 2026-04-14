import { useState } from "react";
import ErrorInput from "./components/ErrorInput";
import ResultPanel from "./components/ResultPanel";
import LoadingState from "./components/LoadingState";
import { explainBug } from "./api/client";
import "./styles/global.css";
import { useTheme } from "./context/ThemeContext";

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { theme, toggleTheme } = useTheme(); // ✅ theme

  async function handleSubmit(text, lang, code) {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await explainBug(text, lang, code);
      setResult(data);
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="app-bg-glow app-bg-glow-left" />
      <div className="app-bg-glow app-bg-glow-right" />

      <div className="app-container">
        <div className="top-row">
          <button onClick={toggleTheme} className="theme-toggle">
          {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>

        <div className="hero-card">
          <h1 className="hero-title">AI Bug Explainer</h1>
          <p className="hero-subtitle">
            Paste your error and code to get precise diagnosis, corrected code, and line-level highlights in seconds.
          </p>
        </div>

        <div className="main-card">
          <ErrorInput onSubmit={handleSubmit} loading={loading} />

          {error && <div className="error-banner">{error}</div>}
        </div>

        {loading && <LoadingState />}
        {!loading && <ResultPanel result={result} />}
      </div>
    </div>
  );
}