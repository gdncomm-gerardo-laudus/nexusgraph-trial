export default function CitationList({ citations }) {
  if (!citations || citations.length === 0) return null;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
        Citations
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {citations.map((c) => (
          <div
            key={`${c.document_id}-${c.chunk_index}`}
            style={{
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "10px 12px",
              background: "#FBFCFE",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span
                style={{
                  background: "#E1F1FF",
                  color: "#0072FF",
                  borderRadius: 6,
                  padding: "1px 7px",
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                [{c.ref}]
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                {c.document_title}
              </span>
              {c.source_format && (
                <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>· {c.source_format}</span>
              )}
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--text-secondary)" }}>
                match {(c.score * 100).toFixed(0)}%
              </span>
            </div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{c.snippet}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
