import { describe, it, expect } from "@jest/globals";
import { chunkText } from "./chunker.js";

describe("chunkText", () => {
  it("returns no chunks for empty/whitespace input", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   \n\n  ")).toEqual([]);
  });

  it("keeps a short document as a single chunk", () => {
    const chunks = chunkText("Just one short paragraph about payments.");
    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toEqual({ index: 0, content: "Just one short paragraph about payments." });
  });

  it("packs multiple paragraphs under the size limit together", () => {
    const text = "Para one.\n\nPara two.\n\nPara three.";
    const chunks = chunkText(text, { maxChars: 1000 });
    expect(chunks).toHaveLength(1);
    expect(chunks[0].content).toContain("Para one.");
    expect(chunks[0].content).toContain("Para three.");
  });

  it("splits into multiple chunks when content exceeds maxChars", () => {
    const para = (n) => `${"word ".repeat(40)}para${n}`; // ~205 chars each
    const text = [para(1), para(2), para(3)].join("\n\n");
    const chunks = chunkText(text, { maxChars: 220 });
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((c, i) => expect(c.index).toBe(i));
  });

  it("hard-splits a single oversized paragraph with overlap", () => {
    const long = "a".repeat(2500);
    const chunks = chunkText(long, { maxChars: 800, overlap: 100 });
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.every((c) => c.content.length <= 800)).toBe(true);
  });

  it("assigns sequential indices", () => {
    const text = Array.from({ length: 5 }, (_, i) => "x".repeat(500) + i).join("\n\n");
    const chunks = chunkText(text, { maxChars: 500 });
    expect(chunks.map((c) => c.index)).toEqual(chunks.map((_, i) => i));
  });
});
