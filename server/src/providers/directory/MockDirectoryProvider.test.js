/**
 * Permission-safety test — the most critical test in the suite.
 *
 * Verifies that two users with non-overlapping access scopes receive
 * correctly trimmed, non-overlapping results for the same topic query.
 *
 * Alice: scopes = ["public", "eng", "payments"]
 *   → should see public + eng + payments docs (inc. doc-010, doc-011)
 *
 * Bob: scopes = ["public", "mobile"]
 *   → should ONLY see public + mobile docs (no eng/payments docs)
 *   → must NEVER see doc-010 (payments, confidential) or doc-011 (PCI-DSS)
 *
 * This test requires a running Postgres with seeded data.
 * Run after: npm run db:migrate && npm run db:seed
 */
import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { MockDirectoryProvider } from "./MockDirectoryProvider.js";
import { end } from "../../db/client.js";

const dir = new MockDirectoryProvider();

const ALICE_SCOPES = ["public", "eng", "payments"];
const BOB_SCOPES = ["public", "mobile"];

// Payments-restricted doc IDs that Bob must NEVER see
const PAYMENTS_RESTRICTED = ["doc-010", "doc-011"];

describe("MockDirectoryProvider — permission safety", () => {
  afterAll(async () => {
    await end();
  });

  it("Alice can find evidence for 'payments' topic", async () => {
    const evidence = await dir.getEvidenceForTopic("payments", ALICE_SCOPES);
    expect(evidence.length).toBeGreaterThan(0);
  });

  it("Bob gets no payments-restricted evidence for 'payments' topic", async () => {
    const evidence = await dir.getEvidenceForTopic("payments", BOB_SCOPES);
    const restrictedDocIds = evidence.map((e) => e.document_id).filter((id) =>
      PAYMENTS_RESTRICTED.includes(id)
    );
    expect(restrictedDocIds).toHaveLength(0);
  });

  it("Bob's payments results only contain docs with 'public' scope", async () => {
    const evidence = await dir.getEvidenceForTopic("payments", BOB_SCOPES);
    for (const row of evidence) {
      expect(BOB_SCOPES).toContain(row.visibility_scope);
    }
  });

  it("Alice sees more payments evidence than Bob (she has payments scope)", async () => {
    const aliceEvidence = await dir.getEvidenceForTopic("payments", ALICE_SCOPES);
    const bobEvidence = await dir.getEvidenceForTopic("payments", BOB_SCOPES);
    expect(aliceEvidence.length).toBeGreaterThan(bobEvidence.length);
  });

  it("Bob can find mobile evidence that Alice cannot (no mobile scope)", async () => {
    const bobMobile = await dir.getEvidenceForTopic("mobile", BOB_SCOPES);
    const aliceMobile = await dir.getEvidenceForTopic("mobile", ALICE_SCOPES);
    // Bob has mobile scope, Alice does not — Bob should see more mobile-restricted docs
    const bobMobileRestricted = bobMobile.filter((e) => e.visibility_scope === "mobile");
    const aliceMobileRestricted = aliceMobile.filter((e) => e.visibility_scope === "mobile");
    expect(bobMobileRestricted.length).toBeGreaterThan(aliceMobileRestricted.length);
  });

  it("no evidence row ever has a scope outside the requesting user's scopes", async () => {
    for (const [scopes, label] of [[ALICE_SCOPES, "Alice"], [BOB_SCOPES, "Bob"]]) {
      for (const topic of ["payments", "search", "mobile", "infrastructure"]) {
        const evidence = await dir.getEvidenceForTopic(topic, scopes);
        for (const row of evidence) {
          expect(scopes).toContain(row.visibility_scope);
        }
      }
    }
  });

  it("getEmployee returns null for an employee not accessible to Bob", async () => {
    // emp-alice is a payments team member with payments scope — Bob has no payments scope
    // Bob should not see Alice's profile unless she has a public/mobile scope doc
    // (her docs are eng/payments — no overlap with bob's scopes [public, mobile])
    const result = await dir.getEmployee("emp-alice", BOB_SCOPES);
    // Alice's scopes are payments/eng; Bob's are public/mobile — no overlap → null
    expect(result).toBeNull();
  });

  it("getEmployee returns a profile for an employee Bob can access", async () => {
    // emp-bob himself is accessible to Bob (same scopes)
    const result = await dir.getEmployee("emp-bob", BOB_SCOPES);
    expect(result).not.toBeNull();
    expect(result.id).toBe("emp-bob");
  });
});
