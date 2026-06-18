import { Router } from "express";
import { providers } from "../providers/index.js";
import { signToken, requireSession } from "../middleware/session.js";

export const authRouter = Router();

// List available dummy users (mock-mode only — helps the login UI populate a picker)
authRouter.get("/users", async (_req, res, next) => {
  try {
    const users = await providers.auth.listUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login  { userId }
authRouter.post("/login", async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: { message: "userId is required" } });
    }
    const user = await providers.auth.authenticate(userId);
    if (!user) {
      return res.status(401).json({ error: { message: "User not found" } });
    }
    const token = signToken({ id: user.id, name: user.name, scopes: user.scopes });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout  (client just discards the token, but this confirms the contract)
authRouter.post("/logout", (_req, res) => {
  res.json({ message: "Logged out" });
});

// GET /api/auth/me
authRouter.get("/me", requireSession, (req, res) => {
  res.json({ user: req.currentUser });
});
