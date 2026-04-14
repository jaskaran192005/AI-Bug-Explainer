export default function LoadingState() {
  return (
    <div style={{ marginTop: "1.25rem", border: "1px solid var(--border)", borderRadius: "14px", padding: "16px", background: "var(--card-bg)" }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        color: "var(--muted-text)",
        fontSize: "14px",
        marginBottom: "20px"
      }}>
        <span style={{
          width: "16px", height: "16px",
          border: "2px solid var(--border)",
          borderTop: "2px solid var(--primary)",
          borderRadius: "50%",
          display: "inline-block",
          animation: "spin 0.8s linear infinite",
        }} />
        Analyzing your error with Llama 3...
      </div>

      {[100, 80, 90].map((w, i) => (
        <div key={i} style={{
          height: "14px",
          background: "color-mix(in srgb, var(--border) 70%, transparent)",
          borderRadius: "6px",
          marginBottom: "10px",
          width: `${w}%`,
          animation: "pulse 1.5s ease-in-out infinite",
          animationDelay: `${i * 0.2}s`
        }} />
      ))}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>
    </div>
  );
}