import { Router, type IRouter } from "express";
import { ExtractSkillsBody } from "@workspace/api-zod";
import { extractSkillsAndInterests } from "../services/extractSkillsService";

const extractRouter: IRouter = Router();

/**
 * POST /api/extract-skills
 * Body: { text: string }
 * Extracts recognized skills and interests from free-text using a simple
 * vocabulary + synonym matcher. See `extractSkillsService.ts`.
 */
extractRouter.post("/extract-skills", (req, res) => {
  const parsed = ExtractSkillsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid request body",
      details: parsed.error.flatten(),
    });
    return;
  }
  const result = extractSkillsAndInterests(parsed.data.text);
  res.json(result);
});

export default extractRouter;
