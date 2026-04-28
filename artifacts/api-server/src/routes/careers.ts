import { Router, type IRouter } from "express";
import { RecommendCareersBody } from "@workspace/api-zod";
import { RecommendationModel } from "@workspace/db";
import { CAREERS } from "../data/careers";
import { recommendCareers } from "../services/recommendationService";
import mongoose from "mongoose";

const careersRouter: IRouter = Router();

/**
 * GET /api/careers
 * Returns the full career catalog (including each career's roadmap).
 */
careersRouter.get("/careers", (_req, res) => {
  res.json(CAREERS);
});

/**
 * POST /api/recommend
 * Body: { skills: string[], interests: string[], rawInput?: string }
 *
 * Runs the AI recommendation logic (skill-overlap scoring + interest tiebreak)
 * and returns the top 3 matches with score, explanation, and missing skills.
 *
 * If the request comes from a logged-in user, the result is also persisted to
 * their history so it shows up on the Dashboard. We persist asynchronously and
 * never block the response on it.
 */
careersRouter.post("/recommend", async (req, res) => {
  const parsed = RecommendCareersBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid request body",
      details: parsed.error.flatten(),
    });
    return;
  }

  const result = recommendCareers(parsed.data);

  // Fire-and-forget: save to history if logged in. Logged-out users still get
  // their recommendations — we just skip the persistence step.
  if (req.isAuthenticated()) {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    
    RecommendationModel.create({
      userId,
      skills: parsed.data.skills,
      interests: parsed.data.interests,
      rawInput: parsed.data.rawInput ?? undefined,
      results: result,
    }).catch((err) => {
      // Don't fail the request if history insert breaks; just log.
      req.log?.error?.({ err }, "Failed to save recommendation history");
    });
  }

  res.json(result);
});

export default careersRouter;
