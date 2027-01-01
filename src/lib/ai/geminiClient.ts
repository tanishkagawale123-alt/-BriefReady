import type { ApiErrorCode } from "@/types/briefready";
import { SYSTEM_INSTRUCTION, buildUserPrompt } from "@/lib/ai/promptBuilder";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GEMINI_TIMEOUT_MS = 20000;

export class GeminiClientError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly retryable: boolean;

  constructor(params: {
    code: ApiErrorCode;
    message: string;
    status: number;
    retryable: boolean;
  }) {
    super(params.message);
    this.name = "GeminiClientError";
    this.code = params.code;
    this.status = params.status;
    this.retryable = params.retryable;
  }
}

export interface GeminiCallOptions {
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/**
 * Calls the Google Gemini generateContent REST endpoint server-side.
 * Never logs or exposes GEMINI_API_KEY in errors or responses.
 */
export async function callGeminiAnalyze(
  requestText: string,
  options: GeminiCallOptions = {}
): Promise<string> {
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    throw new GeminiClientError({
      code: "AI_SERVICE_ERROR",
      message: "AI analysis service is not configured on the server.",
      status: 502,
      retryable: false,
    });
  }

  const model =
    (options.model ?? process.env.GEMINI_MODEL)?.trim() || DEFAULT_GEMINI_MODEL;
  const envTimeout = Number.parseInt(process.env.GEMINI_TIMEOUT_MS ?? "", 10);
  const effectiveTimeout =
    options.timeoutMs && Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : Number.isFinite(envTimeout) && envTimeout > 0
        ? envTimeout
        : DEFAULT_GEMINI_TIMEOUT_MS;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), effectiveTimeout);
  const fetchFn = options.fetchImpl ?? fetch;

  try {
    const response = await fetchFn(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: buildUserPrompt(requestText) }],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
          thinkingConfig: {
            thinkingLevel: "low",
          },
        },
      }),
    });

    if (response.status === 429) {
      throw new GeminiClientError({
        code: "RATE_LIMITED",
        message: "The AI service is currently busy. Please try again shortly.",
        status: 429,
        retryable: true,
      });
    }

    if (response.status === 401 || response.status === 403) {
      throw new GeminiClientError({
        code: "AI_SERVICE_ERROR",
        message: "AI service authentication failed on the server.",
        status: 502,
        retryable: false,
      });
    }

    if (!response.ok) {
      throw new GeminiClientError({
        code: "AI_SERVICE_ERROR",
        message: "The AI analysis service returned an error. Please try again.",
        status: 502,
        retryable: response.status >= 500,
      });
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text || typeof text !== "string") {
      throw new GeminiClientError({
        code: "AI_OUTPUT_INVALID",
        message: "We could not verify the structured analysis response. Please try again.",
        status: 502,
        retryable: true,
      });
    }

    return text;
  } catch (err) {
    if (err instanceof GeminiClientError) throw err;

    if (err instanceof DOMException && err.name === "AbortError") {
      throw new GeminiClientError({
        code: "AI_TIMEOUT",
        message: "The analysis request timed out. Please try again.",
        status: 504,
        retryable: true,
      });
    }

    throw new GeminiClientError({
      code: "AI_SERVICE_ERROR",
      message: "Unable to reach the AI analysis service. Please try again.",
      status: 502,
      retryable: true,
    });
  } finally {
    clearTimeout(timer);
  }
}
