import { Link, NavLink, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

const navLinkStyle = ({ isActive }) => ({
  textDecoration: "none",
  fontSize: 14,
  fontWeight: 500,
  padding: "4px 2px",
  color: isActive ? "#0072FF" : "var(--text-secondary)",
  borderBottom: isActive ? "2px solid #0072FF" : "2px solid transparent",
});

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("nexusgraph_user") || "null");

  function handleLogout() {
    api.auth.logout();
    navigate("/login", { replace: true });
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--surface)" }}>
      {/* Internal app header — Blu internal app style, white 64px */}
      <header style={{
        background: "var(--background)",
        borderBottom: "1px solid var(--border)",
        height: 64,
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        gap: 16,
        flexShrink: 0,
      }}>
        {/* Logo / wordmark */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="#0072FF"/>
            <text x="6" y="22" fontSize="18" fontWeight="bold" fill="#FFCD00">N</text>
          </svg>
          <span style={{ fontWeight: 700, fontSize: 18, color: "#0072FF", fontFamily: "inherit" }}>nexusgraph</span>
          <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 400 }}>AI</span>
        </Link>

        {/* Primary navigation */}
        {user && (
          <nav style={{ display: "flex", gap: 20, marginLeft: 24, alignSelf: "stretch", alignItems: "center" }}>
            <NavLink to="/" end style={navLinkStyle}>
              Expert Finder
            </NavLink>
            <NavLink to="/projects" style={navLinkStyle}>
              Knowledge Bases
            </NavLink>
          </nav>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* User info */}
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-primary)" }}>{user.name}</div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{user.title}</div>
            </div>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "#E1F1FF", color: "#0072FF",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 700, flexShrink: 0,
            }}>
              {user.name?.charAt(0)}
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: "transparent",
                color: "var(--text-secondary)",
                border: "1.5px solid var(--border)",
                borderRadius: 20,
                padding: "6px 14px",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Sign out
            </button>
          </div>
        )}
      </header>

      {/* Main content */}
      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
}
