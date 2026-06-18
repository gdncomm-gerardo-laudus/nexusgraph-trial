// Integration test for Projects + access-aware RAG.
//
// Uses Node's built-in test runner (`node --test`) rather than Jest: PGLite's
// internal dynamic WASM import is incompatible with Jest's --experimental-vm-modules
// sandbox, but works fine under plain Node. Run via `npm run test:int`.
//
// Environment is configured BEFORE importing the app: stub embeddings (no model
// download) + in-memory PGLite (fresh, no disk writes).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";

process.env.EMBEDDING_MODE = "stub";
process.env.PROVIDER_MODE = "mock";
process.env.SEARCH_MODE = "stub"; // offline canned web search/scrape
process.env.USE_PGLITE = "true";
process.env.PGLITE_DATA_DIR = "memory://";
process.env.SESSION_SECRET = process.env.SESSION_SECRET || "test-secret";

let app;
let end;
let request;
let aliceToken;
let bobToken;

const auth = (t) => ({ Authorization: `Bearer ${t}` });

before(async () => {
  request = (await import("supertest")).default;
  app = (await import("../app.js")).default;
  ({ end } = await import("../db/client.js"));

  const alice = await request(app).post("/api/auth/login").send({ userId: "emp-alice" });
  const bob = await request(app).post("/api/auth/login").send({ userId: "emp-bob" });
  aliceToken = alice.body.token;
  bobToken = bob.body.token;
});

after(async () => {
  await end();
});

test("GET /api/projects requires a session", async () => {
  const res = await request(app).get("/api/projects");
  assert.equal(res.status, 401);
});

test("Alice (eng scope) sees the seeded sample project", async () => {
  const res = await request(app).get("/api/projects").set(auth(aliceToken));
  assert.equal(res.status, 200);
  assert.ok(res.body.projects.some((p) => p.id === "proj-sample"));
});

test("Bob (public/mobile) does NOT see the eng-scoped sample project", async () => {
  const res = await request(app).get("/api/projects").set(auth(bobToken));
  assert.equal(res.status, 200);
  assert.ok(!res.body.projects.some((p) => p.id === "proj-sample"));
});

test("creating a project with a scope the user lacks is rejected", async () => {
  const res = await request(app)
    .post("/api/projects")
    .set(auth(bobToken))
    .send({ name: "Sneaky", visibilityScope: "payments" });
  assert.equal(res.status, 403);
});

test("access-aware retrieval: Bob never retrieves higher-scope chunks", async () => {
  // Alice creates a PUBLIC project both users can see.
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Shared KB", visibilityScope: "public" });
  const projectId = create.body.project.id;
  assert.match(projectId, /^proj-/);

  // A public document both can retrieve.
  await request(app)
    .post(`/api/projects/${projectId}/documents`)
    .set(auth(aliceToken))
    .field("title", "Public Mobile Notes")
    .field("visibilityScope", "public")
    .field("text", "Mobile checkout uses public payment widget tokens for guests.");

  // An ENG-scoped document only Alice can retrieve.
  const engIngest = await request(app)
    .post(`/api/projects/${projectId}/documents`)
    .set(auth(aliceToken))
    .field("title", "Engineering Refund Process")
    .field("visibilityScope", "eng")
    .field("text", "Internal engineering refund ledger reconciliation process and rollback steps.");
  const engDocId = engIngest.body.document.id;
  assert.match(engDocId, /^doc-/);
  assert.ok(engIngest.body.chunkCount >= 1);

  const question = "refund ledger reconciliation process";

  // Alice CAN retrieve and cite the eng-scoped document.
  const aliceAsk = await request(app)
    .post(`/api/projects/${projectId}/ask`)
    .set(auth(aliceToken))
    .send({ question });
  assert.equal(aliceAsk.status, 200);
  assert.ok(aliceAsk.body.citations.length > 0);
  assert.ok(aliceAsk.body.citations.some((c) => c.document_id === engDocId));

  // Bob must NEVER retrieve or cite the eng-scoped document.
  const bobAsk = await request(app)
    .post(`/api/projects/${projectId}/ask`)
    .set(auth(bobToken))
    .send({ question });
  assert.equal(bobAsk.status, 200);
  assert.ok(!bobAsk.body.citations.map((c) => c.document_id).includes(engDocId));
});

test("empty project yields a no-evidence answer (not an error)", async () => {
  // Bob creates his own empty project — guaranteed zero retrievable chunks.
  const create = await request(app)
    .post("/api/projects")
    .set(auth(bobToken))
    .send({ name: "Bob Empty KB", visibilityScope: "mobile" });
  const projectId = create.body.project.id;

  const res = await request(app)
    .post(`/api/projects/${projectId}/ask`)
    .set(auth(bobToken))
    .send({ question: "anything at all" });
  assert.equal(res.status, 200);
  assert.equal(res.body.citations.length, 0);
  assert.equal(typeof res.body.answer, "string");
});

test("asking requires a non-empty question", async () => {
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Q Validation", visibilityScope: "eng" });
  const res = await request(app)
    .post(`/api/projects/${create.body.project.id}/ask`)
    .set(auth(aliceToken))
    .send({ question: "  " });
  assert.equal(res.status, 400);
});

test("unsupported upload type is rejected", async () => {
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Upload Validation", visibilityScope: "eng" });
  const res = await request(app)
    .post(`/api/projects/${create.body.project.id}/documents`)
    .set(auth(aliceToken))
    .field("title", "bad")
    .attach("file", Buffer.from("x"), "malware.exe");
  assert.equal(res.status, 400);
});

test("asking in a project outside the user's scope returns 404", async () => {
  const res = await request(app)
    .post("/api/projects/proj-sample/ask")
    .set(auth(bobToken))
    .send({ question: "anything" });
  assert.equal(res.status, 404);
});

test("web search returns results and an empty query is rejected", async () => {
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Web Search KB", visibilityScope: "eng" });
  const projectId = create.body.project.id;

  const empty = await request(app)
    .post(`/api/projects/${projectId}/search`)
    .set(auth(aliceToken))
    .send({ query: "  " });
  assert.equal(empty.status, 400);

  const res = await request(app)
    .post(`/api/projects/${projectId}/search`)
    .set(auth(aliceToken))
    .send({ query: "refund reconciliation" });
  assert.equal(res.status, 200);
  assert.ok(res.body.results.length > 0);
  assert.ok(res.body.results.every((r) => r.url && r.title));
});

test("web ingestion scrapes selections, stores web docs, and is retrievable", async () => {
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Web Ingest KB", visibilityScope: "eng" });
  const projectId = create.body.project.id;

  const search = await request(app)
    .post(`/api/projects/${projectId}/search`)
    .set(auth(aliceToken))
    .send({ query: "payments checkout" });
  const selections = search.body.results.slice(0, 2).map((r) => ({ title: r.title, url: r.url }));
  assert.equal(selections.length, 2);

  const ingest = await request(app)
    .post(`/api/projects/${projectId}/documents/web`)
    .set(auth(aliceToken))
    .send({ selections, visibilityScope: "eng" });
  assert.equal(ingest.status, 201);
  assert.equal(ingest.body.ingested.length, 2);
  assert.equal(ingest.body.failed.length, 0);
  assert.ok(ingest.body.ingested.every((d) => d.chunkCount >= 1 && d.url));

  // The scraped content is retrievable via the normal ask flow.
  const ask = await request(app)
    .post(`/api/projects/${projectId}/ask`)
    .set(auth(aliceToken))
    .send({ question: "refund reconciliation payments checkout" });
  assert.equal(ask.status, 200);
  assert.ok(ask.body.citations.length > 0);
});

test("web ingestion rejects an out-of-scope visibility scope", async () => {
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Web Scope KB", visibilityScope: "eng" });
  const projectId = create.body.project.id;

  const res = await request(app)
    .post(`/api/projects/${projectId}/documents/web`)
    .set(auth(bobToken)) // Bob lacks eng scope; project is eng-scoped → 404 before scope check
    .send({ selections: [{ title: "x", url: "https://example.com/x" }], visibilityScope: "eng" });
  assert.equal(res.status, 404);

  // Bob in his own project cannot ingest with a scope he lacks → 403.
  const bobProj = await request(app)
    .post("/api/projects")
    .set(auth(bobToken))
    .send({ name: "Bob KB", visibilityScope: "mobile" });
  const forbidden = await request(app)
    .post(`/api/projects/${bobProj.body.project.id}/documents/web`)
    .set(auth(bobToken))
    .send({ selections: [{ title: "x", url: "https://example.com/x" }], visibilityScope: "payments" });
  assert.equal(forbidden.status, 403);
});

test("web ingestion requires at least one selection", async () => {
  const create = await request(app)
    .post("/api/projects")
    .set(auth(aliceToken))
    .send({ name: "Web Empty Sel KB", visibilityScope: "eng" });
  const res = await request(app)
    .post(`/api/projects/${create.body.project.id}/documents/web`)
    .set(auth(aliceToken))
    .send({ selections: [], visibilityScope: "eng" });
  assert.equal(res.status, 400);
});
