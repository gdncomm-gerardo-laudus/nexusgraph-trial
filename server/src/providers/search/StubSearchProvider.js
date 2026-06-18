/**
 * StubSearchProvider — deterministic, dependency-free web search/scrape.
 *
 * Returns canned results derived from the query and canned page text derived from
 * the URL. No network, no Python — enough to exercise the full search → select →
 * scrape → ingest → retrieve pipeline in tests and offline runs, and keeps the
 * app Zone-1-safe by default.
 *
 * Selected via SEARCH_MODE=stub.
 */
export class StubSearchProvider {
  constructor() {
    this.mode = "stub";
  }

  async search(query, { max = 8 } = {}) {
    const q = String(query).trim();
    const n = Math.max(1, Math.min(max, 5));
    return Array.from({ length: n }, (_, i) => ({
      title: `${q} — result ${i + 1}`,
      url: `https://example.com/${encodeURIComponent(q)}/${i + 1}`,
      snippet: `Stub snippet ${i + 1} about ${q}. Deterministic offline search result.`,
    }));
  }

  async scrape(url) {
    return {
      title: `Stub page for ${url}`,
      url,
      text:
        `This is deterministic stub content scraped from ${url}. ` +
        "It exists so tests and offline runs can ingest web results without any " +
        "network access. The text mentions refund reconciliation, payments, and " +
        "checkout so retrieval queries have something to match against.",
    };
  }
}
