import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import AppShell from "../components/AppShell";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("nexusgraph_user") || "null");
  const scopes = user?.scopes || ["public"];

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibilityScope, setVisibilityScope] = useState(scopes.includes("public") ? "public" : scopes[0]);

  function load() {
    setLoading(true);
    api.projects
      .list()
      .then(({ projects }) => setProjects(projects))
      .catch((err) => {
        if (err.message.includes("Authentication")) return navigate("/login");
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, [navigate]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const { project } = await api.projects.create({ name, description, visibilityScope });
      navigate(`/projects/${project.id}`);
    } catch (err) {
      setError(err.message);
      setCreating(false);
    }
  }

  return (
    <AppShell>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
              Knowledge Bases
            </h1>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: "6px 0 0" }}>
              Ingest documents, then ask questions answered from cited, permission-trimmed sources.
            </p>
          </div>
          <button
            onClick={() => setShowForm((s) => !s)}
            style={{
              marginLeft: "auto",
              background: "#0072FF",
              color: "#fff",
              border: "none",
              borderRadius: 20,
              padding: "10px 20px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {showForm ? "Cancel" : "New project"}
          </button>
        </div>

        {error && (
          <div style={{ background: "#FFE8E8", color: "#C0292A", borderRadius: 8, padding: "12px 16px", fontSize: 14, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleCreate}
            style={{ background: "var(--background)", border: "1px solid var(--border)", borderRadius: 8, padding: "20px 24px", marginBottom: 24 }}
          >
            <label style={labelStyle}>Project name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} placeholder="e.g. Payments Knowledge Base" />

            <label style={labelStyle}>Description (optional)</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} style={inputStyle} placeholder="What this knowledge base is for" />

            <label style={labelStyle}>Visibility scope</label>
            <select value={visibilityScope} onChange={(e) => setVisibilityScope(e.target.value)} style={inputStyle}>
              {scopes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "0 0 16px" }}>
              Only users who hold this scope will see the project.
            </p>

            <button
              type="submit"
              disabled={creating || !name.trim()}
              style={{ background: creating || !name.trim() ? "#E8E8E8" : "#0072FF", color: creating || !name.trim() ? "#60686E" : "#fff", border: "none", borderRadius: 20, padding: "10px 20px", fontSize: 14, fontWeight: 700, cursor: creating ? "not-allowed" : "pointer" }}
            >
              {creating ? "Creating…" : "Create project"}
            </button>
          </form>
        )}

        {loading ? (
          <div style={{ color: "var(--text-secondary)", fontSize: 14 }}>Loading…</div>
        ) : projects.length === 0 ? (
          <div style={{ background: "#E8F4FF", border: "1px solid #B3D9FF", borderLeft: "4px solid #0072FF", borderRadius: 8, padding: "12px 16px", fontSize: 14 }}>
            No knowledge bases yet. Create one to start ingesting documents.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/projects/${p.id}`)}
                style={{ textAlign: "left", background: "var(--background)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px", cursor: "pointer" }}
              >
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>{p.name}</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", minHeight: 36 }}>{p.description || "No description"}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
                  <span style={{ background: "#E1F1FF", color: "#0072FF", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{p.visibility_scope}</span>
                  <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{p.document_count} doc{Number(p.document_count) !== 1 ? "s" : ""}</span>
                  {p.owner_name && <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-secondary)" }}>{p.owner_name}</span>}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

const labelStyle = { fontSize: 12, fontWeight: 500, color: "var(--text-primary)", display: "block", marginBottom: 6 };
const inputStyle = { width: "100%", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", fontSize: 14, marginBottom: 16, outline: "none", boxSizing: "border-box" };
