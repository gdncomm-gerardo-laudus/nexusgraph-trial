import { describe, it, expect } from "@jest/globals";
import { cosineSimilarity, rankBySimilarity } from "./similarity.js";

describe("cosineSimilarity", () => {
  it("is 1 for identical vectors", () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1, 6);
  });

  it("is 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 6);
  });

  it("is scale-invariant", () => {
    expect(cosineSimilarity([1, 1], [3, 3])).toBeCloseTo(1, 6);
  });

  it("returns 0 when a vector is all zeros", () => {
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
  });
});

describe("rankBySimilarity", () => {
  const items = [
    { id: "a", embedding: [1, 0, 0] },
    { id: "b", embedding: [0.9, 0.1, 0] },
    { id: "c", embedding: [0, 1, 0] },
  ];

  it("orders items by descending similarity to the query", () => {
    const ranked = rankBySimilarity([1, 0, 0], items);
    expect(ranked.map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });

  it("respects topK", () => {
    const ranked = rankBySimilarity([1, 0, 0], items, { topK: 2 });
    expect(ranked).toHaveLength(2);
    expect(ranked.map((r) => r.id)).toEqual(["a", "b"]);
  });

  it("attaches a numeric score without mutating inputs", () => {
    const ranked = rankBySimilarity([1, 0, 0], items, { topK: 1 });
    expect(typeof ranked[0].score).toBe("number");
    expect(items[0].score).toBeUndefined();
  });
});
