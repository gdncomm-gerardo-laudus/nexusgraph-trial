import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import AppShell from "../components/AppShell";
import ExpertCard from "../components/ExpertCard";

const SUGGESTED_TOPICS = ["payments", "search", "authentication", "infrastructure", "machine-learning", "mobile", "security", "data-engineering"];

export default function SearchPage() {
  const [topic, setTopic] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleSearch(e) {
    e.preventDefault();
    const t = topic.trim();
    if (!t) return;
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const data = await api.experts.search(t);
      setResults(data);
    } catch (err) {
      if (err.message.includes("Authentication")) {
        localStorage.removeItem("nexusgraph_token");
        localStorage.removeItem("nexusgraph_user");
        navigate("/login");
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSuggest(t) {
    setTopic(t);
    setResults(null);
    setError(null);
  }

  return (
    <AppShell>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
        {/* Search header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>
            Find an expert
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 24 }}>
            Search by topic, technology, or domain. Results are permission-trimmed to your access scope and ranked by evidence.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <input
              type="text"
              placeholder="e.g. payments, search ranking, authentication…"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              style={{
                flex: 1,
                border: "1.5px solid #0072FF",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 14,
                background: "#FFFFFF",
                outline: "none",
                fontFamily: "inherit",
              }}
            />
            <button
              type="submit"
              disabled={!topic.trim() || loading}
              style={{
                background: !topic.trim() || loading ? "#E8E8E8" : "#0072FF",
                color: !topic.trim() || loading ? "#60686E" : "#FFFFFF",
                border: "none",
                borderRadius: 20,
                padding: "10px 24px",
                fontSize: 14,
                fontWeight: 700,
                cursor: !topic.trim() || loading ? "not-allowed" : "pointer",
                whiteSpace: "nowrap",
                transition: "background 0.15s",
              }}
            >
              {loading ? "Searching…" : "Find experts"}
            </button>
          </form>

          {/* Suggested topics */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {SUGGESTED_TOPICS.map((t) => (
              <button
                key={t}
                onClick={() => handleSuggest(t)}
                style={{
                  background: "#E1F1FF",
                  color: "#0072FF",
                  borderRadius: 20,
                  padding: "6px 14px",
                  fontSize: 13,
                  fontWeight: 500,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div style={{
            background: "#FFE8E8", color: "#C0292A",
            borderRadius: 8, padding: "12px 16px", fontSize: 14, marginBottom: 24,
          }}>
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{
                background: "#F5F5F5", borderRadius: 8,
                height: 96, animation: "pulse 1.5s ease-in-out infinite",
              }} />
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && results && (
          <div>
            {results.experts.length === 0 ? (
              <div style={{
                background: "#E8F4FF",
                border: "1px solid #B3D9FF",
                borderLeft: "4px solid #0072FF",
                borderRadius: 8,
                padding: "12px 16px",
                fontSize: 14,
                color: "#000",
                display: "flex",
                gap: 10,
              }}>
                <span style={{ color: "#0072FF", fontSize: 18 }}>ℹ</span>
                <span>
                  {results.message ||
                    `No experts found for "${results.topic}" within your access scope. Try a different topic or contact your admin.`}
                </span>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: 16, fontSize: 13, color: "var(--text-secondary)" }}>
                  {results.experts.length} expert{results.experts.length !== 1 ? "s" : ""} found for{" "}
                  <span style={{ color: "#0072FF", fontWeight: 600 }}>"{results.topic}"</span>
                  {" "}— ranked by evidence and recency
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {results.experts.map((expert, idx) => (
                    <ExpertCard key={expert.id} expert={expert} rank={idx + 1} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
