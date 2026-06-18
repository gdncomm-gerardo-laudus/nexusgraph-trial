/**
 * Split text into retrieval chunks. Deterministic (no model, no randomness).
 *
 * Packs paragraphs into windows up to `maxChars`. A single paragraph longer than
 * `maxChars` is hard-split into overlapping windows so no content is lost and
 * adjacent windows share context.
 *
 * Returns `[{ index, content }]`.
 */
export function chunkText(text, { maxChars = 800, overlap = 100 } = {}) {
  const clean = String(text || "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];

  const paragraphs = clean
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const pieces = [];
  let buf = "";
  const flush = () => {
    if (buf.trim()) pieces.push(buf.trim());
    buf = "";
  };

  for (const para of paragraphs) {
    if (para.length > maxChars) {
      flush();
      let start = 0;
      while (start < para.length) {
        const end = Math.min(start + maxChars, para.length);
        pieces.push(para.slice(start, end).trim());
        if (end >= para.length) break;
        start = Math.max(0, end - overlap);
      }
      continue;
    }
    if (buf && (buf.length + 2 + para.length) > maxChars) {
      flush();
      buf = para;
    } else {
      buf = buf ? `${buf}\n\n${para}` : para;
    }
  }
  flush();

  return pieces.map((content, index) => ({ index, content }));
}
