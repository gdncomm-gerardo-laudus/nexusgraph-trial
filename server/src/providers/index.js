import { MockAuthProvider } from "./auth/MockAuthProvider.js";
import { MockDirectoryProvider } from "./directory/MockDirectoryProvider.js";
import { LocalExpertRanker } from "./ranker/LocalExpertRanker.js";
import { LocalEmbeddingProvider } from "./embedding/LocalEmbeddingProvider.js";
import { StubEmbeddingProvider } from "./embedding/StubEmbeddingProvider.js";
import { LocalRagAnswerer } from "./rag/LocalRagAnswerer.js";

const mode = process.env.PROVIDER_MODE || "mock";

// Embedding mode is independent of PROVIDER_MODE so tests/offline runs can use
// the stub embedder (no model download) while everything else stays "mock".
const embeddingMode = process.env.EMBEDDING_MODE || "local";

function buildEmbedder() {
  if (embeddingMode === "stub") return new StubEmbeddingProvider();
  if (embeddingMode === "local") return new LocalEmbeddingProvider();
  // Future Zone 2: "azure" → AzureOpenAIEmbeddingProvider
  throw new Error(`Unknown EMBEDDING_MODE: ${embeddingMode}`);
}

function buildProviders() {
  if (mode === "mock") {
    return {
      auth: new MockAuthProvider(),
      directory: new MockDirectoryProvider(),
      ranker: new LocalExpertRanker(),
      embedder: buildEmbedder(),
      rag: new LocalRagAnswerer(),
    };
  }
  // Future: "graph" → EntraAuthProvider + GraphDirectoryProvider + AzureOpenAIRanker
  //         + AzureOpenAIEmbeddingProvider + AzureOpenAIRagAnswerer
  throw new Error(`Unknown PROVIDER_MODE: ${mode}`);
}

export const providers = buildProviders();
