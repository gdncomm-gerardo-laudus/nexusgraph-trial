# NexusGraph AI

An access-aware enterprise knowledge graph application with two capabilities:

- **Expert Finder** — *"Who knows about `<topic>` — with cited evidence and confidence?"*
- **Knowledge Bases (RAG)** — create a project, ingest documents (`.txt`/`.md`/`.pdf`/`.docx`/`.xlsx`), and ask questions answered from cited, **permission-trimmed** passages.

Built on the squad standard stack (React CRA + Tailwind + Blu, Express, PostgreSQL). **Zone 1: fully local, no external API calls** — embeddings run on-device via Transformers.js. Provider seam ready for Microsoft Graph + Azure OpenAI (Zone 2) swap-in.

---

## Quick start

### Prerequisites

- Node.js 20 LTS (see `.nvmrc`)
- **No Docker required for dev** — an embedded Postgres (PGLite) runs in-process and auto-seeds on first boot. (Real Postgres is still supported via `DATABASE_URL` + `USE_PGLITE=false`.)

### 1. Copy env file

```bash
cp .env.example .env
```

Edit `.env` and set a `SESSION_SECRET` (any random string). Defaults: `USE_PGLITE=true`, `PORT=3001`, `EMBEDDING_MODE=local`.

### 2. Start the server

```bash
cd server && npm install
npm run dev
```

Server runs on `http://localhost:3001`. On first boot PGLite auto-creates and seeds the dev DB (17 employees, 5 teams, 15 documents, 30 contributions, non-overlapping access scopes, and a sample knowledge-base project) into `data/nexusgraph-dev/` (gitignored).

### 3. Start the frontend

```bash
# In client/
npm install
npm start
```

CRA dev server on `http://localhost:3000` (proxies `/api` to `:3001`).

### Note on embeddings (first run)

The first time you ask a question or ingest a document, the local embedding model (`Xenova/bge-base-en-v1.5`, quantized q8, ~110MB) downloads once into `data/models/` and then runs fully offline. For a lighter download set `EMBEDDING_MODEL=Xenova/bge-small-en-v1.5` (~33MB). Blu fonts are optional — the app falls back to system sans-serif if absent.

---

## Run tests

```bash
cd server
npm test        # fast unit tests (no DB, no model): ranker, chunker, similarity, extractText
npm run test:int  # RAG + access-aware retrieval integration (in-memory PGLite, stub embedder)
npm run test:all  # full Jest suite incl. DB-backed auth/experts/directory tests
```

`npm test` and `npm run test:int` need neither Postgres nor the embedding model (the integration test uses an in-memory DB and a deterministic stub embedder, so it stays fast and offline).

**Test coverage:**
- `LocalExpertRanker` — unit tests (scoring, ranking, confidence/freshness, deduplication)
- `chunker` / `similarity` / `extractText` — unit tests (chunking, cosine ranking, file parsing incl. an xlsx round-trip)
- `projects.int.js` — **access-aware RAG permission-safety**: a lower-scope user (Bob) never retrieves or cites higher-scope chunks; the higher-scope user (Alice) does
- `MockDirectoryProvider` / `/api/auth` / `/api/experts` — Expert Finder permission-safety + route integration (`test:all`)

---

## Architecture

```
client/  React CRA + Tailwind + Blu design system
  pages/   Login · Search · ExpertDetail · Projects · ProjectWorkspace
  components/  AppShell · ExpertCard · ConfidenceBadge · FreshnessBadge · AnswerCard · CitationList

server/  Express + Node 20
  routes/      auth · experts · projects (create/list/get/ingest/ask)
  middleware/  session (JWT, local secret)
  providers/   ← the Zone seam
    auth/       MockAuthProvider  →  EntraAuthProvider (Zone 2)
    directory/  MockDirectoryProvider (Postgres, ACL-trimmed)  →  GraphDirectoryProvider
    ranker/     LocalExpertRanker (deterministic)  →  AzureOpenAIRanker
    embedding/  LocalEmbeddingProvider (Transformers.js) · StubEmbeddingProvider  →  AzureOpenAIEmbeddingProvider
    rag/        LocalRagAnswerer (extractive)  →  AzureOpenAIRagAnswerer
  services/    chunker · similarity · extractText (pdf/docx/xlsx/txt/md) · retrievalService · ingestService
  db/          schema · migrate · seed · pglite-setup · client (PGLite or pg)
```

### Provider seam

Set `PROVIDER_MODE=mock` (default) for Zone 1. Set `PROVIDER_MODE=graph` to use Microsoft Graph + Azure OpenAI (Zone 2, requires Entra app registration and `AZURE_*` env vars). Embeddings are selected independently via `EMBEDDING_MODE` (`local` real model · `stub` deterministic/offline).

### Knowledge Bases (RAG) flow

1. Create a **project** (a knowledge base) with a visibility scope.
2. **Ingest** documents — paste text or upload `.txt`/`.md`/`.pdf`/`.docx`/`.xlsx`. Files are parsed locally, chunked, embedded, and stored with the document's visibility scope denormalized onto each chunk.
3. **Ask** a question — the query is embedded, candidate chunks are **permission-trimmed at the DB boundary**, cosine-ranked, and the top passages are assembled into an extractive answer with citations. (LLM-generated answers are the Zone 2 swap-in.)

### What every search result includes (PRD-mandated)

- **Cited evidence** — document title + source URL + contribution type
- **Confidence** — high / medium / low (based on evidence weight)
- **Freshness** — recent / moderate / stale (based on last contribution date)
- **"Why this person"** — templated explanation of why they matched

### Permission model

Even in mock mode, every query is permission-trimmed: the `DirectoryProvider` only returns documents whose `visibility_scope` is in the requesting user's `access_scopes`. The ranker never cites out-of-scope evidence. The permission-safety test proves this for two users with non-overlapping scopes.

---

## Test users (seeded)

| User | Scopes | Good for testing |
|---|---|---|
| Alice Santoso | public, eng, payments | See payments-restricted docs + eng docs |
| Bob Hendra | public, mobile | See only public + mobile docs — never payments |
| Evan Kurniawan | public, eng, search | Search team evidence |
| Kevin Tanaka | public, data | Data engineering evidence |

---

## Deployment

See [TECH_STACK.md](TECH_STACK.md) for Docker + GKE deployment instructions.

---

## Zone 2 upgrade path (future)

1. Implement `EntraAuthProvider` (MSAL, delegated auth)
2. Implement `GraphDirectoryProvider` (Microsoft Graph SDK, returns permission-trimmed results automatically)
3. Implement `AzureOpenAIRanker` (richer summaries + semantic matching)
4. Implement `AzureOpenAIEmbeddingProvider` and `AzureOpenAIRagAnswerer` (generated answers over the same retrieved + trimmed chunks)
5. Set `PROVIDER_MODE=graph` + `EMBEDDING_MODE=azure` + add `AZURE_*` env vars + GKE Secrets
6. Security review + pilot with real tenant scope

No changes to routes, middleware, or client code required.
