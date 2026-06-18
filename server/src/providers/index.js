import { MockAuthProvider } from "./auth/MockAuthProvider.js";
import { MockDirectoryProvider } from "./directory/MockDirectoryProvider.js";
import { LocalExpertRanker } from "./ranker/LocalExpertRanker.js";
import { LocalEmbeddingProvider } from "./embedding/LocalEmbeddingProvider.js";
import { StubEmbeddingProvider } from "./embedding/StubEmbeddingProvider.js";
import { LocalRagAnswerer } from "./rag/LocalRagAnswerer.js";
import { PythonSearchProvider } from "./search/PythonSearchProvider.js";
import { StubSearchProvider } from "./search/StubSearchProvider.js";

const mode = process.env.PROVIDER_MODE || "mock";

// Embedding mode is independent of PROVIDER_MODE so tests/offline runs can use
// the stub embedder (no model download) while everything else stays "mock".
const embeddingMode = process.env.EMBEDDING_MODE || "local";

// Search mode is independent too: "python" shells out to scripts/web_search.py
// (crosses the Zone 1 boundary on demand); "stub" stays offline for tests.
const searchMode = process.env.SEARCH_MODE || "python";

function buildEmbedder() {
  if (embeddingMode === "stub") return new StubEmbeddingProvider();
  if (embeddingMode === "local") return new LocalEmbeddingProvider();
  // Future Zone 2: "azure" → AzureOpenAIEmbeddingProvider
  throw new Error(`Unknown EMBEDDING_MODE: ${embeddingMode}`);
}

function buildSearch() {
  if (searchMode === "stub") return new StubSearchProvider();
  if (searchMode === "python") return new PythonSearchProvider();
  throw new Error(`Unknown SEARCH_MODE: ${searchMode}`);
}

function buildProviders() {
  if (mode === "mock") {
    return {
      auth: new MockAuthProvider(),
      directory: new MockDirectoryProvider(),
      ranker: new LocalExpertRanker(),
      embedder: buildEmbedder(),
      rag: new LocalRagAnswerer(),
      search: buildSearch(),
    };
  }
  // Future: "graph" → EntraAuthProvider + GraphDirectoryProvider + AzureOpenAIRanker
  //         + AzureOpenAIEmbeddingProvider + AzureOpenAIRagAnswerer
  throw new Error(`Unknown PROVIDER_MODE: ${mode}`);
}

export const providers = buildProviders();
