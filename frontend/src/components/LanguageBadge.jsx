const LANG_COLORS = {
  python:     { bg: "#dbeafe", color: "#1e40af" },
  javascript: { bg: "#fef9c3", color: "#854d0e" },
  typescript: { bg: "#e0e7ff", color: "#3730a3" },
  java:       { bg: "#fee2e2", color: "#991b1b" },
  rust:       { bg: "#ffedd5", color: "#9a3412" },
  go:         { bg: "#d1fae5", color: "#065f46" },
  cpp:        { bg: "#f3e8ff", color: "#6b21a8" },
  unknown:    { bg: "#f3f4f6", color: "#374151" },
};

export default function LanguageBadge({ language }) {
  const lang = language?.toLowerCase() || "unknown";
  const style = LANG_COLORS[lang] || LANG_COLORS.unknown;

  return (
    <span style={{
      display: "inline-block",
      padding: "2px 10px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 500,
      background: style.bg,
      color: style.color,
    }}>
      {language || "unknown"}
    </span>
  );
}