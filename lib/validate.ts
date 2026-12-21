import { z } from "zod";
import type { WorkType } from "./types";

export const WorkTypeSchema = z.enum(["video", "graphic", "web", "other"]) as z.ZodType<WorkType>;
export type { WorkType };

export const FindingSchema = z.object({
  id: z.string(),
  category: z.enum(["deliverable", "constraint", "date", "responsibility", "feature"]),
  requirement: z.string().min(1),
  status: z.enum(["confirmed", "unclear", "missing"]),
  source_quote: z.string().nullable(),
  source_start: z.number().nullable(),
  source_end: z.number().nullable(),
  reason: z.string().min(1),
  priority: z.enum(["high", "medium", "low"]),
  provenance: z.string().min(1),
  decisionId: z.string().nullable(),
});

export const AnalyseRequestSchema = z.object({
  workType: WorkTypeSchema,
  message: z.string().min(1).max(5000),
});

export const ScopeCheckRequestSchema = z.object({
  confirmedFindings: z.array(FindingSchema),
  newMessage: z.string().min(1).max(5000),
});

export type AnalyseRequest = z.infer<typeof AnalyseRequestSchema>;
export type ScopeCheckRequest = z.infer<typeof ScopeCheckRequestSchema>;
export type ValidatedFinding = z.infer<typeof FindingSchema>;
