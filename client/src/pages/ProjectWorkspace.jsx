import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api";
import AppShell from "../components/AppShell";
import AnswerCard from "../components/AnswerCard";
import WebSearchDialog from "../components/WebSearchDialog";

const ACCEPT = ".txt,.md,.pdf,.docx,.xlsx";

export default function ProjectWorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const user = JSON.parse(localStorage.getItem("nexusgraph_user") || "null");
  const scopes = user?.scopes || ["public"];

  const [project, setProject] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ingestion state
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [docScope, setDocScope] = useState(scopes[0]);
  const [ingesting, setIngesting] = useState(false);
  const [ingestMsg, setIngestMsg] = useState(null);

  // Web search ingestion state
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [webIngesting, setWebIngesting] = useState(false);

  // Ask state
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState(null);

  function load() {
    setLoading(true);
    api.projects
      .get(id)
      .then(({ project, documents }) => {
        setProject(project);
        setDocuments(documents);
        setDocScope((s) => (scopes.includes(project.visibility_scope) ? project.visibility_scope : s));
      })
      .catch((err) => {
        if (err.message.includes("Authentication")) return navigate("/login");
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, [id, navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleIngest(e) {
    e.preventDefault();
    setIngestMsg(null);
    setError(null);
    if (!file && !text.trim()) {
      setError("Provide a file or paste some text to ingest.");
      return;
    }
    setIngesting(true);
    try {
      const fd = new FormData();
      if (title.trim()) fd.append("title", title.trim());
      fd.append("visibilityScope", docScope);
      if (file) fd.append("file", file);
      else fd.append("text", text);

      const res = await api.projects.ingest(id, fd);
      setIngestMsg(`Ingested "${res.document.title}" — ${res.chunkCount} chunk${res.chunkCount !== 1 ? "s" : ""} embedded.`);
      setTitle("");
      setText("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setIngesting(false);
    }
  }

  async function handleWebSearch(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setError(null);
    setIngestMsg(null);
    setSearchResults(null);
    try {
      const res = await api.projects.webSearch(id, { query: searchQuery.trim() });
      setSearchResults(res.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  }

  async function handleWebIngest(selections) {
    setWebIngesting(true);
    setError(null);
    try {
      const res = await api.projects.ingestWeb(id, { selections, visibilityScope: docScope });
      const n = res.ingested.length;
      let msg = `Ingested ${n} web result${n !== 1 ? "s" : ""}.`;
      if (res.failed.length) msg += ` ${res.failed.length} failed.`;
      setIngestMsg(msg);
      setSearchResults(null);
      setSearchQuery("");
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setWebIngesting(false);
    }
  }

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await api.projects.ask(id, question.trim());
      setAnswer(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setAsking(false);
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div style={{ maxWidth: 900, margin: "32px auto", padding: "0 24px", color: "var(--text-secondary)" }}>Loading…</div>
      </AppShell>
    );
  }

  if (error && !project) {
    return (
      <AppShell>
        <div style={{ maxWidth: 900, margin: "32px auto", padding: "0 24px" }}>
          <div style={{ background: "#FFE8E8", color: "#C0292A", borderRadius: 8, padding: "12px 16px", fontSize: 14, marginBottom: 16 }}>{error}</div>
          <Link to="/projects" style={{ color: "#0072FF", fontSize: 14 }}>← Back to knowledge bases</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
        {/* Breadcrumb */}
        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
          <Link to="/projects" style={{ color: "var(--text-secondary)", textDecoration: "none" }}>Knowledge Bases</Link>
          <span style={{ margin: "0 6px", color: "#C0C0C0" }}>›</span>
          <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{project.name}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>{project.name}</h1>
          <span style={{ background: "#E1F1FF", color: "#0072FF", borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{project.visibility_scope}</span>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>{project.description || "No description"}</p>

        {error && (
          <div style={{ background: "#FFE8E8", color: "#C0292A", borderRadius: 8, padding: "12px 16px", fontSize: 14, margin: "12px 0" }}>{error}</div>
        )}

        {/* Ask */}
        <section style={{ marginTop: 24 }}>
          <h2 style={sectionTitle}>Ask this knowledge base</h2>
          <form onSubmit={handleAsk} style={{ display: "flex", gap: 12 }}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. How does the refund reconciliation process work?"
              style={{ flex: 1, border: "1.5px solid #0072FF", borderRadius: 8, padding: "10px 16px", fontSize: 14, outline: "none" }}
            />
            <button type="submit" disabled={asking || !question.trim()} style={primaryBtn(asking || !question.trim())}>
              {asking ? "Thinking…" : "Ask"}
            </button>
          </form>
          {answer && <AnswerCard result={answer} />}
        </section>

        {/* Ingest */}
        <section style={{ marginTop: 32 }}>
          <h2 style={sectionTitle}>Add knowledge</h2>
          <form onSubmit={handleIngest} style={{ background: "var(--background)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
            <label style={labelStyle}>Title (optional — defaults to file name)</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} placeholder="Document title" />

            <label style={labelStyle}>Upload a file ({ACCEPT})</label>
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPT}
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={{ ...inputStyle, padding: "7px 12px" }}
            />

            <div style={{ fontSize: 12, color: "var(--text-secondary)", margin: "-8px 0 12px" }}>— or paste text —</div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!!file}
              rows={5}
              placeholder={file ? "Using uploaded file…" : "Paste document content here"}
              style={{ ...inputStyle, fontFamily: "inherit", resize: "vertical", opacity: file ? 0.5 : 1 }}
            />

            <label style={labelStyle}>Visibility scope</label>
            <select value={docScope} onChange={(e) => setDocScope(e.target.value)} style={inputStyle}>
              {scopes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {ingestMsg && (
              <div style={{ background: "#E6F8EC", color: "#1B7F3B", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 12 }}>{ingestMsg}</div>
            )}

            <button type="submit" disabled={ingesting} style={primaryBtn(ingesting)}>
              {ingesting ? "Embedding…" : "Ingest document"}
            </button>
          </form>

          {/* Web search ingestion */}
          <form onSubmit={handleWebSearch} style={{ marginTop: 16, background: "var(--background)", border: "1px solid var(--border)", borderRadius: 8, padding: "18px 20px" }}>
            <label style={labelStyle}>Or search the web</label>
            <div style={{ display: "flex", gap: 12 }}>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. refund reconciliation best practices"
                style={{ ...inputStyle, marginBottom: 0 }}
              />
              <button type="submit" disabled={searching || !searchQuery.trim()} style={primaryBtn(searching || !searchQuery.trim())}>
                {searching ? "Searching…" : "Search"}
              </button>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 8 }}>
              Results will be added with the “{docScope}” visibility scope selected above.
            </div>
          </form>

          {searchResults && (
            <WebSearchDialog
              results={searchResults}
              ingesting={webIngesting}
              onCancel={() => setSearchResults(null)}
              onConfirm={handleWebIngest}
            />
          )}
        </section>

        {/* Documents */}
        <section style={{ marginTop: 32 }}>
          <h2 style={sectionTitle}>Documents ({documents.length})</h2>
          {documents.length === 0 ? (
            <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>No documents yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {documents.map((d) => (
                <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px" }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{d.title}</span>
                  <span style={{ background: "#F0F2F5", color: "var(--text-secondary)", borderRadius: 6, padding: "1px 7px", fontSize: 11 }}>{d.visibility_scope}</span>
                  <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-secondary)" }}>{d.chunk_count} chunk{Number(d.chunk_count) !== 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

const sectionTitle = { fontSize: 16, fontWeight: 700, color: "var(--text-primary)", marginBottom: 12 };
const labelStyle = { fontSize: 12, fontWeight: 500, color: "var(--text-primary)", display: "block", marginBottom: 6 };
const inputStyle = { width: "100%", border: "1px solid var(--border)", borderRadius: 8, padding: "9px 12px", fontSize: 14, marginBottom: 16, outline: "none", boxSizing: "border-box" };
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
