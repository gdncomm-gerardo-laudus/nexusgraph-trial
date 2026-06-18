import { describe, it, expect, afterAll } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";
import { end } from "../../db/client.js";

afterAll(async () => {
  await end();
});

describe("POST /api/auth/login", () => {
  it("returns 400 when userId is missing", async () => {
    const res = await request(app).post("/api/auth/login").send({});
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/userId/i);
  });

  it("returns 401 for an unknown userId", async () => {
    const res = await request(app).post("/api/auth/login").send({ userId: "nonexistent" });
    expect(res.status).toBe(401);
  });

  it("returns a token and user for a valid seeded userId", async () => {
    const res = await request(app).post("/api/auth/login").send({ userId: "emp-alice" });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.id).toBe("emp-alice");
    expect(res.body.user.name).toBe("Alice Santoso");
  });
});

describe("GET /api/auth/me", () => {
  it("returns 401 without a token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("returns current user when token is valid", async () => {
    const loginRes = await request(app).post("/api/auth/login").send({ userId: "emp-alice" });
    const { token } = loginRes.body;

    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe("emp-alice");
  });
});

describe("GET /api/auth/users", () => {
  it("returns a list of available users", async () => {
    const res = await request(app).get("/api/auth/users");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
    expect(res.body.users.length).toBeGreaterThan(0);
  });
});
