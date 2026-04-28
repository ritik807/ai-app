/**
 * Lightweight NLP service for free-text input.
 * --------------------------------------------
 *
 * Goal: turn a sentence like
 *   "I love coding in JavaScript and solving math problems"
 * into structured arrays of recognized skills + interests.
 *
 * Approach (no external API needed):
 *   1. Build a vocabulary from the career catalog (every requiredSkill and
 *      every relatedInterest), so we only ever match terms we can act on.
 *   2. Lowercase the user's text and search for each vocab term as a
 *      whole-word substring (so "react" doesn't match "reaction"). We also
 *      handle common synonyms (e.g. "js" -> "javascript", "ml" -> "machine
 *      learning").
 *   3. Return the deduped skills + interests that hit.
 *
 * This is intentionally simple, deterministic, and easy to defend in a viva.
 * It can be swapped out for an LLM call (e.g. OpenAI) without changing the
 * route contract — see `extractWithLLM` placeholder note.
 */

import { CAREERS } from "../data/careers";

const SYNONYMS: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  ml: "machine learning",
  ai: "ai",
  ux: "user experience",
  ui: "ui",
  k8s: "kubernetes",
  pg: "sql",
  postgres: "sql",
  postgresql: "sql",
  "react.js": "react",
  reactjs: "react",
  "node": "node.js",
  nodejs: "node.js",
  "rest": "rest apis",
  api: "rest apis",
  apis: "rest apis",
};

function buildVocab(): { skills: Set<string>; interests: Set<string> } {
  const skills = new Set<string>();
  const interests = new Set<string>();
  for (const c of CAREERS) {
    for (const s of c.requiredSkills) skills.add(s.toLowerCase());
    for (const i of c.relatedInterests) interests.add(i.toLowerCase());
  }
  return { skills, interests };
}

const VOCAB = buildVocab();

/** Escape a string for use inside a RegExp. */
function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-word search inside `text` (case-insensitive). */
function containsTerm(text: string, term: string): boolean {
  // \b doesn't play well with terms containing dots like "node.js" — fall back
  // to a looser boundary: the term must be flanked by start/end or non-letter.
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(term)}([^a-z0-9]|$)`, "i");
  return re.test(text);
}

export type ExtractResult = { skills: string[]; interests: string[] };

export function extractSkillsAndInterests(rawText: string): ExtractResult {
  const text = (rawText || "").toLowerCase();
  if (!text.trim()) return { skills: [], interests: [] };

  // 1. Apply synonym expansion BEFORE matching, so "js" pulls in "javascript".
  let normalized = text;
  for (const [from, to] of Object.entries(SYNONYMS)) {
    if (containsTerm(normalized, from)) {
      normalized += ` ${to}`;
    }
  }

  // 2. Match vocab terms.
  const skills: string[] = [];
  for (const term of VOCAB.skills) {
    if (containsTerm(normalized, term)) skills.push(term);
  }
  const interests: string[] = [];
  for (const term of VOCAB.interests) {
    if (containsTerm(normalized, term)) interests.push(term);
  }

  return {
    skills: Array.from(new Set(skills)).sort(),
    interests: Array.from(new Set(interests)).sort(),
  };
}
