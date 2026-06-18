import { useNavigate } from "react-router-dom";
import FreshnessBadge from "./FreshnessBadge";
import ConfidenceBadge from "./ConfidenceBadge";

export default function ExpertCard({ expert, rank }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/experts/${expert.id}`)}
      style={{
        background: "var(--background)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        padding: "16px 20px",
        cursor: "pointer",
        transition: "border-color 0.15s",
        display: "flex",
        gap: 16,
        alignItems: "flex-start",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#0072FF")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
    >
      {/* Rank + avatar column */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: "var(--text-secondary)", fontWeight: 500 }}>#{rank}</span>
        <div style={{
          width: 40, height: 40, borderRadius: "50%",
          background: "#E1F1FF", color: "#0072FF",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, fontWeight: 700,
        }}>
          {expert.name.charAt(0)}
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Name + title row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>{expert.name}</span>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{expert.title}</span>
          <span style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 4,
            padding: "2px 8px",
            fontSize: 11,
            color: "var(--text-secondary)",
          }}>
            {expert.team}
          </span>
        </div>

        {/* Confidence + freshness badges */}
        <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
          <ConfidenceBadge level={expert.confidence} />
          <FreshnessBadge level={expert.freshness} />
        </div>

        {/* Why explanation */}
        <p style={{
          fontSize: 13,
          color: "var(--text-secondary)",
          margin: "0 0 10px",
          lineHeight: 1.5,
        }}>
          {expert.why}
        </p>

        {/* Citations */}
        {expert.citations && expert.citations.length > 0 && (
          <div>
            <div style={{
              fontSize: 11,
              fontWeight: 600,
              color: "#0072FF",
              textTransform: "uppercase",
              letterSpacing: "0.6px",
              marginBottom: 6,
              paddingBottom: 4,
              borderBottom: "1px solid #E1F1FF",
            }}>
              Evidence ({expert.citations.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {expert.citations.slice(0, 3).map((c) => (
                <div key={c.document_id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ContributionTypeBadge type={c.contribution_type} />
                  <a
                    href={c.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ fontSize: 13, color: "#0072FF", textDecoration: "none" }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
                  >
                    {c.document_title}
                  </a>
                  <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                    {formatDate(c.contributed_at)}
                  </span>
                  <FreshnessBadge level={c.freshness} small />
                </div>
              ))}
              {expert.citations.length > 3 && (
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  +{expert.citations.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ContributionTypeBadge({ type }) {
  const colors = {
    author: { bg: "#E6FCE9", text: "#027A1A" },
    editor: { bg: "#E1F1FF", text: "#004DB3" },
    reviewer: { bg: "#FFF9E0", text: "#8A6A00" },
    commenter: { bg: "#F5F5F5", text: "#60686E" },
  };
  const c = colors[type] || colors.commenter;
  return (
    <span style={{
      background: c.bg,
      color: c.text,
      fontSize: 10,
      padding: "2px 6px",
      borderRadius: 6,
      fontWeight: 600,
      flexShrink: 0,
      textTransform: "capitalize",
    }}>
      {type}
    </span>
  );
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
