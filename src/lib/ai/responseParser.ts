import {
  rawAiAnalysisSchema,
  type RawAiAnalysis,
} from "@/lib/validation/analyzeResponseSchema";

/**
 * Parses raw LLM text output into a strictly validated RawAiAnalysis object.
 * Handles accidental markdown code fences (```json ... ```) gracefully.
 */
export function parseAiAnalysisOutput(rawText: string): RawAiAnalysis {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(unfenced);
  } catch {
    throw new Error("AI_OUTPUT_INVALID: Response was not valid JSON.");
  }

  const result = rawAiAnalysisSchema.safeParse(parsedJson);
  if (!result.success) {
    throw new Error("AI_OUTPUT_INVALID: Response failed schema validation.");
  }

  return result.data;
}
