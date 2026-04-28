import { pgTable, text, timestamp, jsonb, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";

/**
 * Persisted recommendation history.
 *
 * Each row is one "Get recommendations" run by an authenticated user, so the
 * Dashboard can show their past requests and the top results that came back.
 */
export const recommendationsTable = pgTable("recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  skills: jsonb("skills").$type<string[]>().notNull(),
  interests: jsonb("interests").$type<string[]>().notNull(),
  rawInput: text("raw_input"),
  results: jsonb("results").$type<unknown>().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRecommendationSchema = createInsertSchema(
  recommendationsTable,
).omit({ id: true, createdAt: true });

export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type RecommendationRow = typeof recommendationsTable.$inferSelect;
