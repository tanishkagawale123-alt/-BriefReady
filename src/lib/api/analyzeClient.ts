import type {
  AnalyzeApiResponse,
  AnalyzeRequest,
  AnalysisResult,
  ApiError,
} from "@/types/briefready";
import { MIN_REQUEST_LENGTH, MAX_REQUEST_LENGTH } from "@/lib/constants";
import { getDemoAnalysisFixture } from "@/lib/mocks/demoAnalysisFixture";

export interface AnalyzeOptions {
  /** Use isolated development fixture when POST /api/analyze is not yet built. */
  useFixtureFallback?: boolean;
  signal?: AbortSignal;
}

export interface AnalyzeClientOutcome {
  data: AnalysisResult | null;
  error: ApiError["error"] | null;
  source: "api" | "fixture" | null;
}

export function validateRequestText(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return "Please paste a client project request before analyzing.";
  }
  if (trimmed.length < MIN_REQUEST_LENGTH) {
    return `Please enter at least ${MIN_REQUEST_LENGTH} characters so there is enough context to review.`;
  }
  if (text.length > MAX_REQUEST_LENGTH) {
    return `Request is too long (${text.length.toLocaleString()} characters). Maximum allowed is ${MAX_REQUEST_LENGTH.toLocaleString()}.`;
  }
  return null;
}

/**
 * Typed client for POST /api/analyze following API_CONTRACT.md v1.0.0.
 * Never swallows errors silently; fixture fallback is explicit and labelled.
 */
export async function analyzeProjectRequest(
  requestText: string,
  options: AnalyzeOptions = {}
): Promise<AnalyzeClientOutcome> {
  const validationError = validateRequestText(requestText);
  if (validationError) {
    return {
      data: null,
      source: null,
      error: {
        code: "VALIDATION_ERROR",
        message: validationError,
        fieldErrors: { requestText: validationError },
        retryable: false,
      },
    };
  }

  const payload: AnalyzeRequest = { requestText };

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: options.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      if (options.useFixtureFallback) {
        return {
          data: getDemoAnalysisFixture(requestText),
          error: null,
          source: "fixture",
        };
      }
      return {
        data: null,
        source: null,
        error: {
          code: "AI_OUTPUT_INVALID",
          message:
            "The analysis endpoint returned an unexpected non-JSON response.",
          retryable: true,
        },
      };
    }

    const body = (await response.json()) as AnalyzeApiResponse;

    if (body && typeof body === "object" && "ok" in body && body.ok === false) {
      return {
        data: null,
        source: null,
        error: body.error,
      };
    }

    if (!response.ok || !body || typeof body !== "object" || !("ok" in body)) {
      if (options.useFixtureFallback && response.status === 404) {
        return {
          data: getDemoAnalysisFixture(requestText),
          error: null,
          source: "fixture",
        };
      }
      return {
        data: null,
        source: null,
        error: {
          code: "AI_SERVICE_ERROR",
          message:
            "Unable to complete analysis right now. Please try again shortly.",
          retryable: true,
        },
      };
    }

    return {
      data: body,
      error: null,
      source: "api",
    };
  } catch (err) {
    if (
      options.signal?.aborted ||
      (err instanceof Error && err.name === "AbortError")
    ) {
      return {
        data: null,
        source: null,
        error: {
          code: "AI_TIMEOUT",
          message: "Analysis was cancelled or timed out. Please try again.",
          retryable: true,
        },
      };
    }

    if (options.useFixtureFallback) {
      return {
        data: getDemoAnalysisFixture(requestText),
        error: null,
        source: "fixture",
      };
    }

    return {
      data: null,
      source: null,
      error: {
        code: "INTERNAL_ERROR",
        message:
          "Network error while contacting POST /api/analyze. Check your connection and try again.",
        retryable: true,
      },
    };
  }
}
