import { query } from "../db/client.js";
import { rankBySimilarity } from "./similarity.js";

/**
 * Permission-aware semantic retrieval.
 *
 * 1. Embeds the question (query-prefixed by the embedder for BGE).
 * 2. Fetches candidate chunks the user is allowed to see (scope-trimmed at the
 *    DB boundary, optionally scoped to one project).
 * 3. Cosine-ranks them in JS and returns the top-K.
 *
 * The embedder is injected so tests can substitute a stub without a model load.
 */
export async function retrieveChunks({ question, scopes, projectId = null, topK = 6, embedder }) {
  const queryVec = await embedder.embedQuery(question);

  const params = [scopes];
  let sql = `
    SELECT c.id, c.document_id, c.project_id, c.chunk_index, c.content,
           c.embedding, c.visibility_scope, c.source_format,
           d.title AS document_title
    FROM document_chunks c
    JOIN documents d ON d.id = c.document_id
    WHERE c.visibility_scope = ANY($1::text[])`;
  if (projectId) {
    params.push(projectId);
    sql += ` AND c.project_id = $${params.length}`;
  }

  const { rows } = await query(sql, params);
  const items = rows.map((r) => ({ ...r, embedding: JSON.parse(r.embedding) }));

  return rankBySimilarity(queryVec, items, { topK }).filter((r) => r.score > 0);
}
