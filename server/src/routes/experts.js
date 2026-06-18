import { Router } from "express";
import { providers } from "../providers/index.js";
import { requireSession } from "../middleware/session.js";

export const expertsRouter = Router();

// All expert routes require an authenticated session
expertsRouter.use(requireSession);

// GET /api/experts?topic=<topic>
expertsRouter.get("/", async (req, res, next) => {
  try {
    const { topic } = req.query;
    if (!topic || topic.trim() === "") {
      return res.status(400).json({ error: { message: "topic query parameter is required" } });
    }

    const currentUser = req.currentUser;

    // 1. Get permission-trimmed evidence for this user
    const evidence = await providers.directory.getEvidenceForTopic(topic.trim(), currentUser.scopes);

    if (evidence.length === 0) {
      return res.json({
        topic: topic.trim(),
        experts: [],
        message: "No evidence found for this topic within your access scope.",
      });
    }

    // 2. Rank experts using the local ranker
    const ranked = await providers.ranker.rankExperts(evidence, topic.trim());

    res.json({ topic: topic.trim(), experts: ranked });
  } catch (err) {
    next(err);
  }
});

// GET /api/experts/:id
expertsRouter.get("/:id", async (req, res, next) => {
  try {
    const currentUser = req.currentUser;
    const expert = await providers.directory.getEmployee(req.params.id, currentUser.scopes);

    if (!expert) {
      return res.status(404).json({ error: { message: "Expert not found or not accessible" } });
    }

    res.json({ expert });
  } catch (err) {
    next(err);
  }
});
