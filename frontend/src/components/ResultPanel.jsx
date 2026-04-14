import { useState } from "react";
import LanguageBadge from "./LanguageBadge";
import DiffView from "./DiffView";

export default function ResultPanel({ result }) {
  const [copied, setCopied] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  if (!result) return null;

  function copyFix() {
    navigator.clipboard.writeText(result.fixed_code || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div style={{ marginTop: "2rem", display: "flex", flexDirection: "column", gap: "16px" }}>
      <div
        style={{
          background: "var(--card-bg)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          padding: "14px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <LanguageBadge language={result.detected_language} />
          <span style={{ fontSize: "12px", padding: "4px 8px", borderRadius: "999px", border: "1px solid var(--border)" }}>
            Confidence: {result.confidence_score || 0}%
          </span>
        </div>
        <p style={{ marginTop: "12px", marginBottom: "8px" }}>
          <strong>What is wrong:</strong> {result.plain_explanation || "No explanation returned."}
        </p>
        <p style={{ margin: "8px 0" }}>
          <strong>Root cause:</strong> {result.root_cause || "No root cause returned."}
        </p>
        <p style={{ margin: "8px 0 0" }}>
          <strong>How to fix:</strong> {result.fix_explanation || "No fix explanation returned."}
        </p>
      </div>

      {/* Top bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "12px", fontWeight: 600 }}>Detailed Result</span>

        <button
          onClick={() => setShowRaw(!showRaw)}
          style={{
            padding: "6px 10px",
            fontSize: "12px",
            borderRadius: "6px",
            border: "1px solid var(--border)",
            background: "var(--card-bg)",
          }}
        >
          {showRaw ? "Hide Raw" : "Show Raw"}
        </button>
      </div>

      {/* Raw JSON */}
      {showRaw && (
        <pre
          style={{
            background: "var(--card-bg)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            padding: "12px",
            fontSize: "12px",
            overflowX: "auto",
          }}
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      )}

      {Array.isArray(result.suggested_fixes) && result.suggested_fixes.length > 0 && (
        <div style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: "10px", padding: "14px" }}>
          <p style={{ marginTop: 0, fontWeight: 600 }}>Suggested fixes</p>
          <ul style={{ margin: 0, paddingLeft: "18px" }}>
            {result.suggested_fixes.map((item, idx) => (
              <li key={`${item}-${idx}`} style={{ marginBottom: "6px" }}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {Array.isArray(result.line_highlights) && result.line_highlights.length > 0 && (
        <div style={{ background: "var(--card-bg)", border: "1px solid var(--border)", borderRadius: "10px", padding: "14px" }}>
          <p style={{ marginTop: 0, fontWeight: 600 }}>Wrong and updated lines</p>
          {result.line_highlights.map((item, idx) => (
            <div key={`line-change-${idx}`} style={{ marginBottom: "10px", borderTop: idx ? "1px solid var(--border)" : "none", paddingTop: idx ? "10px" : 0 }}>
              <div style={{ fontSize: "12px", marginBottom: "6px" }}>
                Changed lines: old {item.original_start_line || "-"}-{item.original_end_line || "-"} {"->"} new {item.updated_start_line || "-"}-{item.updated_end_line || "-"}
              </div>
              {item.original_snippet && (
                <pre style={{ margin: "4px 0", padding: "8px", background: "#fff1f2", borderRadius: "6px", fontSize: "12px", overflowX: "auto" }}>
                  <code>{item.original_snippet}</code>
                </pre>
              )}
              {item.updated_snippet && (
                <pre style={{ margin: "4px 0", padding: "8px", background: "#f0fdf4", borderRadius: "6px", fontSize: "12px", overflowX: "auto" }}>
                  <code>{item.updated_snippet}</code>
                </pre>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fixed Code */}
      {result.fixed_code && (
        <div
          style={{
            background: "var(--card-bg)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 14px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <span style={{ fontSize: "12px" }}>Fixed Code</span>

            <button
              onClick={copyFix}
              style={{
                fontSize: "12px",
                padding: "4px 10px",
                borderRadius: "6px",
                border: "1px solid var(--border)",
                background: copied ? "#d1fae5" : "var(--card-bg)",
              }}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>

          {/* Code */}
          <pre
            style={{
              margin: 0,
              padding: "14px",
              overflowX: "auto",
              fontSize: "13px",
              lineHeight: 1.6,
            }}
          >
            <code>{result.fixed_code}</code>
          </pre>

          {/* Diff */}
          <div style={{ padding: "0 14px 14px" }}>
            <DiffView original={result.original_code} fixed={result.fixed_code} />
          </div>
        </div>
      )}
    </div>
  );
}