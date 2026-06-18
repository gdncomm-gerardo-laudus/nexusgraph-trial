/**
 * Cosine similarity over plain number arrays. Vectors from the embedder are
 * already L2-normalized, but we divide by norms anyway so this is correct for
 * any input (and for the stub embedder).
 */
export function cosineSimilarity(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/**
 * Score each item against the query vector and return the top-K by similarity.
 * Each item must carry an `embedding: number[]`. Returns shallow copies with an
 * added numeric `score`.
 */
export function rankBySimilarity(queryVec, items, { topK = 6 } = {}) {
  return items
    .map((item) => ({ ...item, score: cosineSimilarity(queryVec, item.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
