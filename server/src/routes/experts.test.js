import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";
import { end } from "../../db/client.js";

let aliceToken;
let bobToken;

beforeAll(async () => {
  const [aliceRes, bobRes] = await Promise.all([
    request(app).post("/api/auth/login").send({ userId: "emp-alice" }),
    request(app).post("/api/auth/login").send({ userId: "emp-bob" }),
  ]);
  aliceToken = aliceRes.body.token;
  bobToken = bobRes.body.token;
});

afterAll(async () => {
  await end();
});

describe("GET /api/experts", () => {
  it("returns 401 without token", async () => {
    const res = await request(app).get("/api/experts?topic=payments");
    expect(res.status).toBe(401);
  });

  it("returns 400 when topic is missing", async () => {
    const res = await request(app)
      .get("/api/experts")
      .set("Authorization", `Bearer ${aliceToken}`);
    expect(res.status).toBe(400);
  });

  it("Alice gets payments experts with citations", async () => {
    const res = await request(app)
      .get("/api/experts?topic=payments")
      .set("Authorization", `Bearer ${aliceToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.experts)).toBe(true);
    expect(res.body.experts.length).toBeGreaterThan(0);

    // Every expert must have the required PRD fields
    for (const expert of res.body.experts) {
      expect(expert).toHaveProperty("id");
      expect(expert).toHaveProperty("confidence");
      expect(expert).toHaveProperty("freshness");
      expect(expert).toHaveProperty("why");
      expect(Array.isArray(expert.citations)).toBe(true);
      expect(expert.citations.length).toBeGreaterThan(0);
    }
  });

  it("Alice's results include citation-backed evidence with source URLs", async () => {
    const res = await request(app)
      .get("/api/experts?topic=payments")
      .set("Authorization", `Bearer ${aliceToken}`);
    for (const expert of res.body.experts) {
      for (const citation of expert.citations) {
        expect(citation).toHaveProperty("document_title");
        expect(citation).toHaveProperty("document_url");
        expect(citation).toHaveProperty("contribution_type");
        expect(citation).toHaveProperty("freshness");
      }
    }
  });

  // Permission-safety: Bob's results for 'payments' must not include payments-restricted docs
  it("Bob's payments results never expose payments-restricted document IDs", async () => {
    const PAYMENTS_RESTRICTED = ["doc-010", "doc-011"];
    const res = await request(app)
      .get("/api/experts?topic=payments")
      .set("Authorization", `Bearer ${bobToken}`);
    expect(res.status).toBe(200);

    const citedDocIds = (res.body.experts || []).flatMap((e) =>
      (e.citations || []).map((c) => c.document_id)
    );
    for (const id of citedDocIds) {
      expect(PAYMENTS_RESTRICTED).not.toContain(id);
    }
  });

  it("returns a message (not an error) when no evidence found within scope", async () => {
    // Bob has no 'search' scope for restricted search docs, only eng-visible ones
    // Query a topic Bob has no docs for
    const res = await request(app)
      .get("/api/experts?topic=xxxxxxnosuchtopic")
      .set("Authorization", `Bearer ${bobToken}`);
    expect(res.status).toBe(200);
    expect(res.body.experts).toHaveLength(0);
    expect(res.body).toHaveProperty("message");
  });

  it("Alice sees more search experts than Bob (she has eng scope, Bob does not)", async () => {
    const [aliceRes, bobRes] = await Promise.all([
      request(app).get("/api/experts?topic=search").set("Authorization", `Bearer ${aliceToken}`),
      request(app).get("/api/experts?topic=search").set("Authorization", `Bearer ${bobToken}`),
    ]);
    expect(aliceRes.body.experts.length).toBeGreaterThan(bobRes.body.experts.length);
  });
});

describe("GET /api/experts/:id", () => {
  it("returns 401 without token", async () => {
    const res = await request(app).get("/api/experts/emp-alice");
    expect(res.status).toBe(401);
  });

  it("Alice can fetch her own profile", async () => {
    const res = await request(app)
      .get("/api/experts/emp-alice")
      .set("Authorization", `Bearer ${aliceToken}`);
    expect(res.status).toBe(200);
    expect(res.body.expert.id).toBe("emp-alice");
  });

  it("Bob cannot access Alice's profile (no overlapping scope)", async () => {
    const res = await request(app)
      .get("/api/experts/emp-alice")
      .set("Authorization", `Bearer ${bobToken}`);
    expect(res.status).toBe(404);
  });

  it("returns 404 for nonexistent employee", async () => {
    const res = await request(app)
      .get("/api/experts/emp-doesnotexist")
      .set("Authorization", `Bearer ${aliceToken}`);
    expect(res.status).toBe(404);
  });
});
