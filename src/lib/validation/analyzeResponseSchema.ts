import { z } from "zod";

export const requirementCategorySchema = z.enum([
  "deliverables",
  "features",
  "pages",
  "design",
  "deadlines",
  "budget",
  "integrations",
  "content",
  "responsibilities",
  "exclusions",
  "constraints",
]);

export const requirementStatusSchema = z.enum([
  "confirmed",
  "unclear",
  "missing",
]);

export const questionPrioritySchema = z.enum(["high", "medium", "low"]);

export const evidenceVerificationStatusSchema = z.enum([
  "verified",
  "fuzzy_verified",
  "unverified",
  "not_applicable",
]);

export const findingProvenanceSchema = z.enum([
  "client_request",
  "system_check",
]);

export const detectionSourceSchema = z.enum(["deterministic", "llm", "both"]);

/**
 * Schema for raw structured JSON returned by the LLM before server-side
 * evidence verification and deterministic enrichment.
 */
export const rawAiFindingSchema = z
  .object({
    id: z.string().min(1).max(120),
    field: requirementCategorySchema,
    label: z.string().min(1).max(120),
    status: requirementStatusSchema,
    value: z.string().max(500).nullable(),
    evidenceQuote: z.string().max(1000).nullable(),
    reason: z.string().min(1).max(600),
  })
  .strict();

export const rawAiContradictionSchema = z
  .object({
    id: z.string().min(1).max(120),
    field: requirementCategorySchema,
    title: z.string().min(1).max(160),
    description: z.string().min(1).max(800),
    severity: questionPrioritySchema,
    evidenceQuoteA: z.string().max(1000).nullable(),
    evidenceQuoteB: z.string().max(1000).nullable(),
    suggestedQuestion: z.string().min(1).max(400),
  })
  .strict();

export const rawAiQuestionSchema = z
  .object({
    id: z.string().min(1).max(120),
    relatedFindingId: z.string().min(1).max(120),
    priority: questionPrioritySchema,
    question: z.string().min(1).max(400),
    reason: z.string().min(1).max(600),
  })
  .strict();

export const rawAiAnalysisSchema = z
  .object({
    findings: z.array(rawAiFindingSchema).max(40),
    contradictions: z.array(rawAiContradictionSchema).max(20).default([]),
    questions: z.array(rawAiQuestionSchema).max(30).default([]),
  })
  .strict();

export type RawAiAnalysis = z.infer<typeof rawAiAnalysisSchema>;
export type RawAiFinding = z.infer<typeof rawAiFindingSchema>;
export type RawAiContradiction = z.infer<typeof rawAiContradictionSchema>;
export type RawAiQuestion = z.infer<typeof rawAiQuestionSchema>;
