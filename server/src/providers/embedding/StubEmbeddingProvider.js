/**
 * StubEmbeddingProvider — deterministic, dependency-free embeddings.
 *
 * Hashes word tokens into a fixed-dimension bag-of-words vector, then L2-normalizes.
 * Passages and queries that share words get higher cosine similarity, which is
 * enough to exercise the full chunk → embed → store → retrieve pipeline in tests
 * and offline runs WITHOUT downloading the real model.
 *
 * Selected via EMBEDDING_MODE=stub.
 */
export class StubEmbeddingProvider {
  constructor() {
    this.model = "stub";
    this.dimension = Number(process.env.EMBEDDING_DIM) || 768;
  }

  _embedOne(text) {
    const vec = new Array(this.dimension).fill(0);
    const tokens = String(text).toLowerCase().match(/[a-z0-9]+/g) || [];
    for (const tok of tokens) {
      let h = 0;
      for (let i = 0; i < tok.length; i++) {
        h = (h * 31 + tok.charCodeAt(i)) >>> 0;
      }
      vec[h % this.dimension] += 1;
    }
    const norm = Math.sqrt(vec.reduce((s, x) => s + x * x, 0)) || 1;
    return vec.map((x) => x / norm);
  }

  async embedPassages(texts) {
    if (!Array.isArray(texts) || texts.length === 0) return [];
    return texts.map((t) => this._embedOne(t));
  }

  async embedQuery(text) {
    return this._embedOne(text);
  }
}
