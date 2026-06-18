import CitationList from "./CitationList";

export default function AnswerCard({ result }) {
  if (!result) return null;
  const hasEvidence = result.citations && result.citations.length > 0;

  return (
    <div
      style={{
        background: "var(--background)",
        border: "1px solid var(--border)",
        borderLeft: `4px solid ${hasEvidence ? "#0072FF" : "#FFCD00"}`,
        borderRadius: 8,
        padding: "16px 20px",
        marginTop: 20,
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
        Answer
      </div>
      <div
        style={{
          fontSize: 14,
          lineHeight: 1.6,
          color: "var(--text-primary)",
          whiteSpace: "pre-wrap",
        }}
      >
        {result.answer}
      </div>
      <CitationList citations={result.citations} />
      <div style={{ marginTop: 14, fontSize: 11, color: "var(--text-secondary)" }}>
        Zone 1 — extractive answer assembled locally from permission-trimmed sources. No content leaves your network.
      </div>
    </div>
  );
}
