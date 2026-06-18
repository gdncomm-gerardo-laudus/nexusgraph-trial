import crypto from "crypto";
import { query } from "../db/client.js";
import { chunkText } from "./chunker.js";

/**
 * Ingest one document into a project: persist it, chunk the content, embed each
 * chunk, and store the chunks with their embeddings + denormalized visibility
 * scope (so retrieval can trim by scope without a join).
 *
 * The embedder is injected for testability.
 */
export async function ingestDocument(
  { projectId, title, content, visibilityScope, ownerId, sourceFormat, sourceSystem = "upload", sourceUrl = null },
  { embedder }
) {
  const docId = `doc-${crypto.randomUUID()}`;

  await query(
    `INSERT INTO documents (id, title, owner_id, visibility_scope, source_system, source_url, project_id, content)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [docId, title, ownerId, visibilityScope, sourceSystem, sourceUrl, projectId, content]
  );

  const chunks = chunkText(content);
  if (chunks.length > 0) {
    const vectors = await embedder.embedPassages(chunks.map((c) => c.content));
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i];
      const tokenCount = (c.content.match(/\S+/g) || []).length;
      await query(
        `INSERT INTO document_chunks
           (id, document_id, project_id, chunk_index, content, embedding, visibility_scope, source_format, token_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          `chunk-${crypto.randomUUID()}`,
          docId,
          projectId,
          c.index,
          c.content,
          JSON.stringify(vectors[i]),
          visibilityScope,
          sourceFormat,
          tokenCount,
        ]
      );
    }
  }

  return { documentId: docId, chunkCount: chunks.length };
}
