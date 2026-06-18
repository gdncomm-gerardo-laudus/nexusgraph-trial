export default function ConfidenceBadge({ level, small }) {
  const styles = {
    high: { bg: "#E6FCE9", text: "#027A1A", label: "High confidence" },
    medium: { bg: "#FFF9E0", text: "#8A6A00", label: "Medium confidence" },
    low: { bg: "#F5F5F5", text: "#60686E", label: "Low confidence" },
  };
  const s = styles[level] || styles.low;
  return (
    <span style={{
      background: s.bg,
      color: s.text,
      fontSize: small ? 10 : 11,
      padding: small ? "1px 5px" : "3px 8px",
      borderRadius: 6,
      fontWeight: 600,
      whiteSpace: "nowrap",
    }}>
      {s.label}
    </span>
  );
}
