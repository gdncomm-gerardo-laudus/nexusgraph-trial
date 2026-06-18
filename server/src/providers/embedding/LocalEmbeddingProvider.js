import { pipeline, env } from "@huggingface/transformers";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Cache downloaded model weights inside the gitignored data/ dir (one-time ~110MB
// download on first use, fully offline afterwards). Keeps Zone 1 intact: no
// per-request external calls — only a build-time asset fetch, like npm install.
env.cacheDir = path.join(__dirname, "../../../../data/models");

const MODEL = process.env.EMBEDDING_MODEL || "Xenova/bge-base-en-v1.5";

// Quantized weights: ~110MB download (vs ~430MB fp32), faster inference, and
// negligible quality loss for sentence embeddings. Override with EMBEDDING_DTYPE.
const DTYPE = process.env.EMBEDDING_DTYPE || "q8";

// BGE retrieval requires this instruction prefixed to the QUERY only (not passages).
const QUERY_PREFIX = "Represent this sentence for searching relevant passages: ";

/**
 * LocalEmbeddingProvider — Zone 1 local sentence embeddings via Transformers.js.
 *
 * Produces mean-pooled, L2-normalized vectors, so cosine similarity reduces to a
 * dot product. The pipeline is lazy-loaded on first embed call.
 *
 * Swap point: replace with AzureOpenAIEmbeddingProvider for Zone 2.
 */
export class LocalEmbeddingProvider {
  constructor() {
    this.model = MODEL;
    // bge-base = 768, bge-small = 384 (informational; cosine works at any dim)
    this.dimension = /small/i.test(MODEL) ? 384 : 768;
    this._extractor = null;
  }

  async _pipeline() {
    if (!this._extractor) {
      this._extractor = await pipeline("feature-extraction", this.model, { dtype: DTYPE });
    }
    return this._extractor;
  }

  async _embed(texts) {
    const extractor = await this._pipeline();
    const output = await extractor(texts, { pooling: "mean", normalize: true });
    return output.tolist(); // Tensor → number[][]
  }

  async embedPassages(texts) {
    if (!Array.isArray(texts) || texts.length === 0) return [];
    return this._embed(texts);
  }

  async embedQuery(text) {
    const [vec] = await this._embed([QUERY_PREFIX + text]);
    return vec;
  }
}
