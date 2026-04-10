import { pgTable, text, serial, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const matrixAnalyses = pgTable("matrix_analyses", {
  id: serial("id").primaryKey(),
  currentIssues: text("current_issues").notNull(),
  futureState: text("future_state").notNull(),
  result: jsonb("result").notNull(), // Stores MatrixDataPoint[]
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMatrixAnalysisSchema = createInsertSchema(matrixAnalyses).omit({
  id: true,
  createdAt: true,
});

export type MatrixAnalysis = typeof matrixAnalyses.$inferSelect;
export type InsertMatrixAnalysis = z.infer<typeof insertMatrixAnalysisSchema>;

// Types for the matrix data points
export const matrixDataPointSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().optional(),
  x: z.number(), // Feasibility (0-100)
  y: z.number(), // Impact (0-100)
  quadrant: z.enum(["quick-wins", "strategic-bets", "fill-ins", "drop"]),
});

export type MatrixDataPoint = z.infer<typeof matrixDataPointSchema>;

export const analyzeRequestSchema = z.object({
  currentIssues: z.string(),
  futureState: z.string(),
});
