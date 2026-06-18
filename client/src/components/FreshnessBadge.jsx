export default function FreshnessBadge({ level, small }) {
  const styles = {
    recent: { bg: "#E6FCE9", text: "#027A1A", label: "Recent" },
    moderate: { bg: "#FFF9E0", text: "#8A6A00", label: "Moderate" },
    stale: { bg: "#FFE8E8", text: "#C0292A", label: "Stale" },
  };
  const s = styles[level] || styles.stale;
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
