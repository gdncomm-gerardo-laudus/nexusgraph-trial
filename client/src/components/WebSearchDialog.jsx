import { useMemo, useState } from "react";

/**
 * WebSearchDialog — modal that lists web search results and lets the user pick
 * which ones to ingest. Pure inline-style + CSS-var convention, no extra deps.
 *
 * Props:
 *   results: [{ title, url, snippet }]
 *   ingesting: boolean
 *   onCancel: () => void
 *   onConfirm: (selected: [{ title, url }]) => void
 */
export default function WebSearchDialog({ results, ingesting, onCancel, onConfirm }) {
  const [selected, setSelected] = useState(() => new Set());

  const allSelected = results.length > 0 && selected.size === results.length;

  const toggle = (url) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(url) ? next.delete(url) : next.add(url);
      return next;
    });

  const toggleAll = () =>
    setSelected(() => (allSelected ? new Set() : new Set(results.map((r) => r.url))));

  const chosen = useMemo(
    () => results.filter((r) => selected.has(r.url)).map((r) => ({ title: r.title, url: r.url })),
    [results, selected]
  );

  return (
    <div style={overlay} onClick={ingesting ? undefined : onCancel}>
      <div style={box} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
            Select results to ingest
          </h2>
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{selected.size} selected</span>
        </div>
        <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 12px" }}>
          The full page of each selected result will be fetched, cleaned, and added to this knowledge base.
        </p>

        {results.length === 0 ? (
          <div style={{ fontSize: 14, color: "var(--text-secondary)", padding: "16px 0" }}>No results found.</div>
        ) : (
          <>
            <label style={{ ...row, fontWeight: 600, cursor: "pointer" }}>
              <input type="checkbox" checked={allSelected} onChange={toggleAll} disabled={ingesting} />
              <span style={{ fontSize: 13 }}>Select all</span>
            </label>
            <div style={{ maxHeight: 360, overflowY: "auto", marginTop: 4 }}>
              {results.map((r) => (
                <label key={r.url} style={{ ...row, alignItems: "flex-start", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={selected.has(r.url)}
                    onChange={() => toggle(r.url)}
                    disabled={ingesting}
                    style={{ marginTop: 3 }}
                  />
                  <span style={{ display: "block" }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{r.title}</span>
                    {r.snippet && (
                      <span style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", margin: "2px 0" }}>
                        {r.snippet}
                      </span>
                    )}
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      style={{ fontSize: 12, color: "#0072FF", wordBreak: "break-all" }}
                    >
                      {r.url}
                    </a>
                  </span>
                </label>
              ))}
            </div>
          </>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 }}>
          <button onClick={onCancel} disabled={ingesting} style={secondaryBtn(ingesting)}>
            Cancel
          </button>
          <button onClick={() => onConfirm(chosen)} disabled={ingesting || chosen.length === 0} style={primaryBtn(ingesting || chosen.length === 0)}>
            {ingesting ? "Ingesting…" : `Ingest ${chosen.length} result${chosen.length !== 1 ? "s" : ""}`}
          </button>
        </div>
      </div>
    </div>
  );
}

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 24,
  zIndex: 1000,
};
const box = {
  background: "var(--background)",
  borderRadius: 12,
  padding: "20px 24px",
  width: "100%",
  maxWidth: 620,
  boxShadow: "0 12px 40px rgba(0,0,0,0.18)",
};
const row = { display: "flex", gap: 10, padding: "8px 4px", borderBottom: "1px solid var(--border)" };
const primaryBtn = (disabled) => ({
  background: disabled ? "#E8E8E8" : "#0072FF",
  color: disabled ? "#60686E" : "#fff",
  border: "none",
  borderRadius: 20,
  padding: "10px 24px",
  fontSize: 14,
  fontWeight: 700,
  cursor: disabled ? "not-allowed" : "pointer",
  whiteSpace: "nowrap",
});
const secondaryBtn = (disabled) => ({
  background: "transparent",
  color: "var(--text-secondary)",
  border: "1px solid var(--border)",
  borderRadius: 20,
  padding: "10px 20px",
  fontSize: 14,
  fontWeight: 600,
  cursor: disabled ? "not-allowed" : "pointer",
});
