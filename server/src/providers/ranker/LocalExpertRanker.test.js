import { describe, it, expect } from "@jest/globals";
import { LocalExpertRanker } from "./LocalExpertRanker.js";

const ranker = new LocalExpertRanker();

function makeEvidence({ employeeId = "emp-1", name = "Alice", title = "Engineer", team = "Platform", docId = "doc-1", docTitle = "Payments Guide", type = "author", daysAgo = 5 } = {}) {
  return {
    employee_id: employeeId,
    employee_name: name,
    employee_title: title,
    team_name: team,
    document_id: docId,
    document_title: docTitle,
    document_url: `https://sharepoint.example.com/docs/${docId}`,
    contribution_type: type,
    contributed_at: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString(),
    matched_topic: "payments",
  };
}

describe("LocalExpertRanker", () => {
  it("returns empty array for empty evidence", async () => {
    const result = await ranker.rankExperts([], "payments");
    expect(result).toEqual([]);
  });

  it("returns one expert for single evidence row", async () => {
    const evidence = [makeEvidence()];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("emp-1");
    expect(result[0].name).toBe("Alice");
  });

  it("authors score higher than commenters", async () => {
    const evidence = [
      makeEvidence({ employeeId: "emp-author", name: "Author", type: "author", daysAgo: 10 }),
      makeEvidence({ employeeId: "emp-commenter", name: "Commenter", docId: "doc-2", type: "commenter", daysAgo: 10 }),
    ];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result[0].id).toBe("emp-author");
    expect(result[0].score).toBeGreaterThan(result[1].score);
  });

  it("recent contributions score higher than stale ones for the same type", async () => {
    const evidence = [
      makeEvidence({ employeeId: "emp-recent", name: "Recent", type: "author", daysAgo: 3 }),
      makeEvidence({ employeeId: "emp-stale", name: "Stale", docId: "doc-2", type: "author", daysAgo: 180 }),
    ];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result[0].id).toBe("emp-recent");
    expect(result[0].score).toBeGreaterThan(result[1].score);
  });

  it("deduplicates citations for the same document", async () => {
    // Same doc matched via two different topics → should only appear once in citations
    const evidence = [
      makeEvidence({ docId: "doc-1", type: "author", daysAgo: 5 }),
      { ...makeEvidence({ docId: "doc-1", type: "author", daysAgo: 5 }), matched_topic: "infrastructure" },
    ];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result).toHaveLength(1);
    expect(result[0].citations).toHaveLength(1);
  });

  it("each expert has required fields: id, name, confidence, freshness, why, citations", async () => {
    const result = await ranker.rankExperts([makeEvidence()], "payments");
    const expert = result[0];
    expect(expert).toHaveProperty("id");
    expect(expert).toHaveProperty("name");
    expect(expert).toHaveProperty("confidence");
    expect(expert).toHaveProperty("freshness");
    expect(expert).toHaveProperty("why");
    expect(expert).toHaveProperty("citations");
    expect(Array.isArray(expert.citations)).toBe(true);
  });

  it("confidence is 'high' for an author with very recent contribution", async () => {
    const evidence = [
      makeEvidence({ type: "author", daysAgo: 1 }),
      makeEvidence({ employeeId: "emp-1", docId: "doc-2", type: "author", daysAgo: 2 }),
    ];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result[0].confidence).toBe("high");
  });

  it("freshness is 'stale' for contributions older than 60 days", async () => {
    const evidence = [makeEvidence({ type: "author", daysAgo: 90 })];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result[0].freshness).toBe("stale");
  });

  it("freshness is 'recent' for contributions within 14 days", async () => {
    const evidence = [makeEvidence({ type: "author", daysAgo: 7 })];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result[0].freshness).toBe("recent");
  });

  it("why explanation mentions the employee name and topic", async () => {
    const evidence = [makeEvidence({ name: "Diana", type: "author", daysAgo: 5 })];
    const result = await ranker.rankExperts(evidence, "payments");
    expect(result[0].why).toContain("Diana");
    expect(result[0].why).toContain("payments");
  });

  it("ranks multiple employees in descending score order", async () => {
    const evidence = [
      makeEvidence({ employeeId: "emp-a", name: "A", type: "commenter", daysAgo: 30 }),
      makeEvidence({ employeeId: "emp-b", name: "B", docId: "doc-2", type: "author", daysAgo: 5 }),
      makeEvidence({ employeeId: "emp-c", name: "C", docId: "doc-3", type: "editor", daysAgo: 10 }),
    ];
    const result = await ranker.rankExperts(evidence, "payments");
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].score).toBeGreaterThanOrEqual(result[i + 1].score);
    }
  });
});
