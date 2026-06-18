import { Router } from "express";
import crypto from "crypto";
import multer from "multer";
import { providers } from "../providers/index.js";
import { requireSession } from "../middleware/session.js";
import { query } from "../db/client.js";
import { extractText, isSupported, ExtractError } from "../services/extractText.js";
import { ingestDocument } from "../services/ingestService.js";
import { retrieveChunks } from "../services/retrievalService.js";
import { SearchError } from "../providers/search/PythonSearchProvider.js";

export const projectsRouter = Router();

// All project routes require an authenticated session
projectsRouter.use(requireSession);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_TEXT_CHARS = 2_000_000;
const MAX_SEARCH_RESULTS = 10;
const MAX_WEB_SELECTIONS = 10;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_BYTES } });

// Run multer for one optional file field, mapping upload errors to 400.
function uploadSingle(field) {
  const mw = upload.single(field);
  return (req, res, next) =>
    mw(req, res, (err) => {
      if (err) {
        const msg = err.code === "LIMIT_FILE_SIZE" ? "File exceeds the 10MB limit" : err.message;
        return res.status(400).json({ error: { message: msg } });
      }
      next();
    });
}

// Fetch a project only if it is visible within the user's scopes.
async function getVisibleProject(id, scopes) {
  const { rows } = await query(
    `SELECT p.id, p.name, p.description, p.owner_id, p.visibility_scope, p.created_at,
            e.name AS owner_name
       FROM projects p
       LEFT JOIN employees e ON e.id = p.owner_id
      WHERE p.id = $1 AND p.visibility_scope = ANY($2::text[])`,
    [id, scopes]
  );
  return rows[0] || null;
}

// POST /api/projects — create a knowledge base
projectsRouter.post("/", async (req, res, next) => {
  try {
    const scopes = req.currentUser.scopes;
    const name = (req.body.name || "").trim();
    const description = req.body.description || null;
    const visibilityScope = req.body.visibilityScope || (scopes.includes("public") ? "public" : scopes[0]);

    if (!name) return res.status(400).json({ error: { message: "name is required" } });
    if (!scopes.includes(visibilityScope)) {
      return res.status(403).json({ error: { message: `You cannot create a project with scope "${visibilityScope}"` } });
    }

    const id = `proj-${crypto.randomUUID()}`;
    await query(
      `INSERT INTO projects (id, name, description, owner_id, visibility_scope)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, name, description, req.currentUser.id, visibilityScope]
    );
    res.status(201).json({
      project: { id, name, description, owner_id: req.currentUser.id, visibility_scope: visibilityScope },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects — list projects visible to the user
projectsRouter.get("/", async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.id, p.name, p.description, p.owner_id, p.visibility_scope, p.created_at,
              e.name AS owner_name,
              (SELECT COUNT(*) FROM documents d
                WHERE d.project_id = p.id AND d.visibility_scope = ANY($1::text[])) AS document_count
         FROM projects p
         LEFT JOIN employees e ON e.id = p.owner_id
        WHERE p.visibility_scope = ANY($1::text[])
        ORDER BY p.created_at DESC`,
      [req.currentUser.scopes]
    );
    res.json({ projects: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id — project + its (permission-trimmed) documents
projectsRouter.get("/:id", async (req, res, next) => {
  try {
    const project = await getVisibleProject(req.params.id, req.currentUser.scopes);
    if (!project) return res.status(404).json({ error: { message: "Project not found or not accessible" } });

    const { rows: documents } = await query(
      `SELECT d.id, d.title, d.visibility_scope, d.source_system, d.created_at,
              (SELECT COUNT(*) FROM document_chunks c WHERE c.document_id = d.id) AS chunk_count
         FROM documents d
        WHERE d.project_id = $1 AND d.visibility_scope = ANY($2::text[])
        ORDER BY d.created_at DESC`,
      [req.params.id, req.currentUser.scopes]
    );
    res.json({ project, documents });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/documents — ingest a file or pasted text
projectsRouter.post("/:id/documents", uploadSingle("file"), async (req, res, next) => {
  try {
    const scopes = req.currentUser.scopes;
    const project = await getVisibleProject(req.params.id, scopes);
    if (!project) return res.status(404).json({ error: { message: "Project not found or not accessible" } });

    let title = (req.body.title || "").trim();
    const visibilityScope = req.body.visibilityScope || project.visibility_scope;
    if (!scopes.includes(visibilityScope)) {
      return res.status(403).json({ error: { message: `You cannot ingest with scope "${visibilityScope}"` } });
    }

    let text;
    let sourceFormat;
    if (req.file) {
      if (!isSupported(req.file.originalname)) {
        return res
          .status(400)
          .json({ error: { message: "Unsupported file type. Allowed: .txt, .md, .pdf, .docx, .xlsx" } });
      }
      ({ text, sourceFormat } = await extractText(req.file.buffer, req.file.originalname));
      if (!title) title = req.file.originalname;
    } else if (req.body.text && req.body.text.trim()) {
      text = req.body.text;
      sourceFormat = "paste";
    } else {
      return res.status(400).json({ error: { message: "Provide a file or pasted text" } });
    }

    if (!title) return res.status(400).json({ error: { message: "title is required" } });
    if (!text || !text.trim()) {
      return res.status(422).json({ error: { message: "No text could be extracted from the input" } });
    }
    if (text.length > MAX_TEXT_CHARS) {
      return res.status(400).json({ error: { message: "Content is too large to ingest" } });
    }

    const result = await ingestDocument(
      {
        projectId: project.id,
        title,
        content: text,
        visibilityScope,
        ownerId: req.currentUser.id,
        sourceFormat,
      },
      { embedder: providers.embedder }
    );

    res.status(201).json({
      document: { id: result.documentId, title, visibility_scope: visibilityScope, source_format: sourceFormat },
      chunkCount: result.chunkCount,
    });
  } catch (err) {
    if (err instanceof ExtractError) return res.status(422).json({ error: { message: err.message } });
    next(err);
  }
});

// POST /api/projects/:id/search — search the web for candidate sources.
// Returns lightweight {title,url,snippet} hits for the user to review/select;
// nothing is ingested here.
projectsRouter.post("/:id/search", async (req, res, next) => {
  try {
    const project = await getVisibleProject(req.params.id, req.currentUser.scopes);
    if (!project) return res.status(404).json({ error: { message: "Project not found or not accessible" } });

    const queryText = (req.body.query || "").trim();
    if (!queryText) return res.status(400).json({ error: { message: "query is required" } });

    const requested = Number(req.body.maxResults) || 8;
    const max = Math.max(1, Math.min(requested, MAX_SEARCH_RESULTS));

    const results = await providers.search.search(queryText, { max });
    res.json({ results });
  } catch (err) {
    if (err instanceof SearchError) return res.status(502).json({ error: { message: err.message } });
    next(err);
  }
});

// POST /api/projects/:id/documents/web — scrape selected search results and
// ingest each as a "web" document. Partial failures are reported, not fatal.
projectsRouter.post("/:id/documents/web", async (req, res, next) => {
  try {
    const scopes = req.currentUser.scopes;
    const project = await getVisibleProject(req.params.id, scopes);
    if (!project) return res.status(404).json({ error: { message: "Project not found or not accessible" } });

    const visibilityScope = req.body.visibilityScope || project.visibility_scope;
    if (!scopes.includes(visibilityScope)) {
      return res.status(403).json({ error: { message: `You cannot ingest with scope "${visibilityScope}"` } });
    }

    const selections = Array.isArray(req.body.selections) ? req.body.selections : [];
    if (selections.length === 0) {
      return res.status(400).json({ error: { message: "Provide at least one selection to ingest" } });
    }
    if (selections.length > MAX_WEB_SELECTIONS) {
      return res.status(400).json({ error: { message: `At most ${MAX_WEB_SELECTIONS} results can be ingested at once` } });
    }

    const ingested = [];
    const failed = [];

    for (const sel of selections) {
      const url = (sel?.url || "").trim();
      if (!url) {
        failed.push({ url: sel?.url || "", error: "Missing url" });
        continue;
      }
      try {
        const scraped = await providers.search.scrape(url);
        const content = (scraped.text || "").trim();
        if (!content) {
          failed.push({ url, error: "No text extracted" });
          continue;
        }
        if (content.length > MAX_TEXT_CHARS) {
          failed.push({ url, error: "Content is too large to ingest" });
          continue;
        }
        const title = (sel.title || scraped.title || url).trim();
        const result = await ingestDocument(
          {
            projectId: project.id,
            title,
            content,
            visibilityScope,
            ownerId: req.currentUser.id,
            sourceFormat: "web",
            sourceSystem: "web",
            sourceUrl: url,
          },
          { embedder: providers.embedder }
        );
        ingested.push({ documentId: result.documentId, title, url, chunkCount: result.chunkCount });
      } catch (err) {
        const msg = err instanceof SearchError ? err.message : "Failed to scrape or ingest";
        failed.push({ url, error: msg });
      }
    }

    const status = ingested.length === 0 ? 422 : 201;
    res.status(status).json({ ingested, failed });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/ask — permission-aware retrieval + extractive answer
projectsRouter.post("/:id/ask", async (req, res, next) => {
  try {
    const scopes = req.currentUser.scopes;
    const project = await getVisibleProject(req.params.id, scopes);
    if (!project) return res.status(404).json({ error: { message: "Project not found or not accessible" } });

    const question = (req.body.question || "").trim();
    if (!question) return res.status(400).json({ error: { message: "question is required" } });

    const chunks = await retrieveChunks({
      question,
      scopes,
      projectId: project.id,
      topK: 6,
      embedder: providers.embedder,
    });
    const { answer, citations } = providers.rag.answer(question, chunks);
    res.json({ question, answer, citations });
  } catch (err) {
    next(err);
  }
});
