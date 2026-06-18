/**
 * LocalRagAnswerer — Zone 1 extractive synthesis (no LLM).
 *
 * Given the question and the permission-trimmed, similarity-ranked chunks from
 * the retrieval service, it stitches the top passages into a readable answer
 * with inline citation markers. Every claim is therefore traceable to a cited
 * source — the PRD's "cited by default" guarantee.
 *
 * Swap point: AzureOpenAIRagAnswerer (Zone 2) replaces the extractive assembly
 * with generated prose over the same retrieved + trimmed chunks.
 */
export class LocalRagAnswerer {
  answer(question, chunks) {
    if (!chunks || chunks.length === 0) {
      return {
        answer:
          "No relevant content was found within your access scope for this question. " +
          "Try rephrasing, or ingest documents that cover this topic.",
        citations: [],
      };
    }

    const top = chunks.slice(0, 3);

    const citations = top.map((c, i) => ({
      ref: i + 1,
      document_id: c.document_id,
      document_title: c.document_title,
      chunk_index: c.chunk_index,
      source_format: c.source_format,
      score: Number(c.score.toFixed(4)),
      snippet: snippet(c.content),
    }));

    const body = top.map((c, i) => `${snippet(c.content)} [${i + 1}]`).join("\n\n");

    return {
      answer: `Based on the most relevant passages within your access scope:\n\n${body}`,
      citations,
    };
  }
}

function snippet(text, max = 400) {
  const clean = String(text).replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}
