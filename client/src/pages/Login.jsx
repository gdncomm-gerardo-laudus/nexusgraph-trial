import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export default function LoginPage() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already logged in
    if (localStorage.getItem("nexusgraph_token")) {
      navigate("/", { replace: true });
      return;
    }
    api.auth.listUsers().then(({ users }) => setUsers(users)).catch((err) => {
      setError("Could not load users — is the server running? (" + err.message + ")");
    });
  }, [navigate]);

  async function handleLogin(e) {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const { token, user } = await api.auth.login(selected);
      localStorage.setItem("nexusgraph_token", token);
      localStorage.setItem("nexusgraph_user", JSON.stringify(user));
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "var(--surface)" }}>
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="#0072FF"/>
            <text x="6" y="22" fontSize="18" fontWeight="bold" fill="#FFCD00">N</text>
          </svg>
          <span style={{ fontFamily: "'Blibli', sans-serif", fontWeight: 700, fontSize: 24, color: "#0072FF" }}>
            nexusgraph
          </span>
          <span style={{ fontSize: 12, color: "#60686E", fontWeight: 400 }}>AI</span>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>Expert Finder — internal beta</p>
      </div>

      <div
        style={{
          background: "var(--background)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          padding: "32px 40px",
          width: "100%",
          maxWidth: 420,
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4, color: "var(--text-primary)" }}>
          Sign in
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 24 }}>
          Select a demo user to continue (mock auth)
        </p>

        <form onSubmit={handleLogin}>
          <label style={{ fontSize: 12, fontWeight: 500, color: "var(--text-primary)", display: "block", marginBottom: 6 }}>
            Select user
          </label>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            required
            style={{
              width: "100%",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "9px 12px",
              fontSize: 14,
              background: "var(--background)",
              color: selected ? "var(--text-primary)" : "var(--text-secondary)",
              marginBottom: 8,
              outline: "none",
            }}
          >
            <option value="">Choose a user…</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} — {u.title}, {u.team}
              </option>
            ))}
          </select>

          {selected && (
            <div style={{
              background: "var(--primary-light, #E1F1FF)",
              borderRadius: 6,
              padding: "8px 12px",
              fontSize: 12,
              color: "var(--text-secondary)",
              marginBottom: 16,
            }}>
              <span style={{ color: "#0072FF", fontWeight: 600 }}>Access scopes: </span>
              {users.find((u) => u.id === selected)?.scopes?.join(", ")}
            </div>
          )}

          {error && (
            <div style={{
              background: "#FFE8E8", color: "#C0292A", borderRadius: 6,
              padding: "8px 12px", fontSize: 13, marginBottom: 16,
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!selected || loading}
            style={{
              width: "100%",
              background: !selected || loading ? "#E8E8E8" : "#0072FF",
              color: !selected || loading ? "#60686E" : "#FFFFFF",
              border: "none",
              borderRadius: 20,
              padding: "10px 20px",
              fontSize: 15,
              fontWeight: 700,
              cursor: !selected || loading ? "not-allowed" : "pointer",
              transition: "background 0.15s",
            }}
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>

      <p style={{ marginTop: 20, fontSize: 12, color: "var(--text-secondary)" }}>
        Zone 1 — no external calls · all data is seeded demo data
      </p>
    </div>
  );
}
