import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api";
import AppShell from "../components/AppShell";

export default function ExpertDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.experts.getById(id).then(({ expert }) => setExpert(expert)).catch((err) => {
      if (err.message.includes("Authentication")) {
        navigate("/login");
        return;
      }
      setError(err.message);
    }).finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <AppShell>
        <div style={{ maxWidth: 800, margin: "32px auto", padding: "0 24px" }}>
          <div style={{ background: "#F5F5F5", borderRadius: 8, height: 120 }} />
        </div>
      </AppShell>
    );
  }

  if (error || !expert) {
    return (
      <AppShell>
        <div style={{ maxWidth: 800, margin: "32px auto", padding: "0 24px" }}>
          <div style={{
            background: "#FFE8E8", color: "#C0292A",
            borderRadius: 8, padding: "12px 16px", fontSize: 14, marginBottom: 16,
          }}>
            {error || "Expert not found or not accessible within your scope."}
          </div>
          <Link to="/" style={{ color: "#0072FF", fontSize: 14 }}>← Back to search</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 24px" }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
          <Link to="/" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Search</Link>
          <span style={{ margin: "0 6px", color: "#C0C0C0" }}>›</span>
          <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{expert.name}</span>
        </div>

        {/* Summary card */}
        <div style={{
          background: "var(--background)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          padding: "20px 24px",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}>
          {/* Avatar */}
          <div style={{
            width: 52, height: 52, borderRadius: "50%",
            background: "#E1F1FF", color: "#0072FF",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, fontWeight: 700, flexShrink: 0,
          }}>
            {expert.name.charAt(0)}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }}>
              {expert.name}
            </div>
            <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>
              {expert.title} · {expert.team_name}
            </div>
          </div>

          <div style={{ fontSize: 12, color: "var(--text-secondary)", textAlign: "right" }}>
            <div style={{ marginBottom: 4 }}>
              <span style={{ fontWeight: 500 }}>Business unit: </span>{expert.business_unit}
            </div>
          </div>
        </div>

        {/* Access note */}
        <div style={{
          background: "#E8F4FF",
          border: "1px solid #B3D9FF",
          borderLeft: "4px solid #0072FF",
          borderRadius: 8,
          padding: "10px 16px",
          fontSize: 13,
          marginBottom: 24,
          display: "flex",
          gap: 8,
          color: "var(--text-primary)",
        }}>
          <span style={{ color: "#0072FF" }}>ℹ</span>
          <span>
            You are viewing evidence accessible within your scope. Full contribution history may be broader.
          </span>
        </div>

        <Link to="/" style={{
          color: "#0072FF", fontSize: 14, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4,
        }}>
          ← Back to search
        </Link>
      </div>
    </AppShell>
  );
}
