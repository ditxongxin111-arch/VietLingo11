import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Validation issue schema
export const validationIssueSchema = z.object({
  id: z.string(),
  type: z.enum(['error', 'warning', 'suggestion']),
  severity: z.enum(['critical', 'high', 'medium', 'low']),
  title: z.string(),
  description: z.string(),
  line: z.number().optional(),
  column: z.number().optional(),
  code: z.string(),
  suggestion: z.string().optional(),
  fixable: z.boolean().optional(),
});

// Script analysis results
export const scriptAnalysis = pgTable("script_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  filename: text("filename").notNull(),
  content: text("content").notNull(),
  issues: jsonb("issues").$type<z.infer<typeof validationIssueSchema>[]>().notNull().default([]),
  totalIssues: integer("total_issues").notNull().default(0),
  errors: integer("errors").notNull().default(0),
  warnings: integer("warnings").notNull().default(0),
  suggestions: integer("suggestions").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertScriptAnalysisSchema = createInsertSchema(scriptAnalysis).omit({
  id: true,
  createdAt: true,
});

export type ValidationIssue = z.infer<typeof validationIssueSchema>;
export type ScriptAnalysis = typeof scriptAnalysis.$inferSelect;
export type InsertScriptAnalysis = z.infer<typeof insertScriptAnalysisSchema>;

// Keep users for potential future use
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
