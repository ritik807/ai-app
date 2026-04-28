import { Router, type IRouter } from "express";
import { RecommendationModel } from "@workspace/db";
import mongoose from "mongoose";

const historyRouter: IRouter = Router();

/**
 * GET /api/history
 * Returns the current authenticated user's saved recommendation history
 * (most recent first). 401 if not logged in.
 */
historyRouter.get("/history", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  
  const userId = new mongoose.Types.ObjectId(req.user.id);
  
  const rows = await RecommendationModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json(
    rows.map((r) => ({
      id: r._id,
      skills: r.skills,
      interests: r.interests,
      rawInput: r.rawInput,
      results: r.results,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

export default historyRouter;
