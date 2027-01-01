import { NextResponse } from "next/server";
import type { ApiError } from "@/types/briefready";
import { analyzeRequestSchema } from "@/lib/validation/analyzeRequestSchema";
import { GeminiClientError } from "@/lib/ai/geminiClient";
import { runAnalysisPipeline } from "@/lib/analysis/analysisPipeline";

function errorResponse(
  status: number,
  error: ApiError["error"]
): NextResponse<ApiError> {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return errorResponse(400, {
      code: "INVALID_JSON",
      message: "Request body must be valid JSON.",
      retryable: false,
    });
  }

  const parsed = analyzeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return errorResponse(400, {
      code: "VALIDATION_ERROR",
      message: firstIssue?.message ?? "Invalid client request payload.",
      fieldErrors: {
        requestText: firstIssue?.message ?? "Invalid value.",
      },
      retryable: false,
    });
  }

  try {
    const result = await runAnalysisPipeline(parsed.data.requestText);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof GeminiClientError) {
      return errorResponse(err.status, {
        code: err.code,
        message: err.message,
        retryable: err.retryable,
      });
    }

    if (process.env.NODE_ENV === "development") {
      console.error(
        "[analyze] unexpected error:",
        err instanceof Error ? `${err.name}: ${err.message}` : String(err)
      );
    }

    return errorResponse(500, {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred while analyzing the request.",
      retryable: false,
    });
  }
}
