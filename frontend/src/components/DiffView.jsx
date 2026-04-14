import { diffLines } from "diff";

export default function DiffView({ original, fixed }) {
  if (!original || !fixed || original === fixed) return null;

  const changes = diffLines(original, fixed);

  return (
    <div style={{ marginTop: "16px" }}>
      <p style={{ fontSize: "12px", fontWeight: 500, color: "#6b7280", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        Code diff
      </p>
      <div style={{
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        overflow: "hidden",
        fontSize: "12px",
        lineHeight: 1.7,
      }}>
        {changes.map((part, i) => (
          <pre
            key={i}
            style={{
              margin: 0,
              padding: "2px 14px",
              background: part.added ? "#f0fdf4" : part.removed ? "#fff1f2" : "#ffffff",
              color: part.added ? "#166534" : part.removed ? "#991b1b" : "#374151",
              borderLeft: `3px solid ${part.added ? "#86efac" : part.removed ? "#fca5a5" : "transparent"}`,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {part.added ? "+ " : part.removed ? "- " : "  "}{part.value}
          </pre>
        ))}
      </div>
    </div>
  );
}