/**
 * AI Recommendation Service
 * -------------------------
 *
 * Given a user's skills (and optionally their interests), rank careers in the
 * catalog by how well the user already matches them. The algorithm is the
 * classic skill-overlap model:
 *
 *   1. Lowercase + trim everything so matching is case- and whitespace-insensitive.
 *   2. For each career, count how many of its required skills the user has.
 *      score = matchedSkills.length / requiredSkills.length   (range 0..1)
 *   3. As a small "interest boost", count how many of the career's related
 *      interests the user listed. We use this only as a tiebreaker so it
 *      can't drown out actual skill match.
 *   4. Sort by (score desc, interestBoost desc) and return the top 3.
 *   5. For each result, also return:
 *        - matchedSkills: which of the user's skills counted toward the match
 *        - missingSkills: which required skills the user does NOT have yet
 *        - explanation:  human-readable string ("Matched X out of Y skills")
 *
 * This is intentionally simple and explainable — perfect for a final-year
 * project where the recommendation has to be defensible, not a black box.
 */

import { CAREERS, type Career } from "../data/careers";

export type Recommendation = {
  career: Career;
  score: number;
  scorePercent: number;
  matchedSkills: string[];
  missingSkills: string[];
  interestBoost: number;
  explanation: string;
};

export type RecommendationResponse = {
  recommendations: Recommendation[];
  totalCareersConsidered: number;
};

const TOP_N = 3;

/** Lowercase + trim each entry, drop blanks, dedupe. */
function normalizeList(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values) {
    if (typeof raw !== "string") continue;
    const v = raw.trim().toLowerCase();
    if (!v) continue;
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

export function recommendCareers(input: {
  skills: string[];
  interests: string[];
}): RecommendationResponse {
  const userSkills = new Set(normalizeList(input.skills));
  const userInterests = new Set(normalizeList(input.interests));

  const scored: Recommendation[] = CAREERS.map((career) => {
    const required = career.requiredSkills; // already normalized in seed data
    const matchedSkills = required.filter((s) => userSkills.has(s));
    const missingSkills = required.filter((s) => !userSkills.has(s));

    const score =
      required.length === 0 ? 0 : matchedSkills.length / required.length;
    const scorePercent = Math.round(score * 100);

    const interestBoost = career.relatedInterests.filter((i) =>
      userInterests.has(i),
    ).length;

    const explanation = `Matched ${matchedSkills.length} out of ${required.length} skills`;

    return {
      career,
      score,
      scorePercent,
      matchedSkills,
      missingSkills,
      interestBoost,
      explanation,
    };
  });

  // Rank: highest skill score first, then break ties on interest overlap,
  // then on raw matched skill count, then alphabetical for stability.
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.interestBoost !== a.interestBoost) {
      return b.interestBoost - a.interestBoost;
    }
    if (b.matchedSkills.length !== a.matchedSkills.length) {
      return b.matchedSkills.length - a.matchedSkills.length;
    }
    return a.career.name.localeCompare(b.career.name);
  });

  return {
    recommendations: scored.slice(0, TOP_N),
    totalCareersConsidered: CAREERS.length,
  };
}
