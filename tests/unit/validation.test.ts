import { describe, expect, it } from "vitest";
import { analyzeRequestSchema } from "@/lib/validation/analyzeRequestSchema";
import { MAX_REQUEST_LENGTH } from "@/lib/constants";

describe("analyzeRequestSchema", () => {
  it("accepts a valid request", () => {
    const result = analyzeRequestSchema.safeParse({
      requestText: "Build a modern 5-page website quickly.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty and whitespace-only input", () => {
    expect(analyzeRequestSchema.safeParse({ requestText: "" }).success).toBe(false);
    expect(
      analyzeRequestSchema.safeParse({ requestText: "     \n\t  " }).success
    ).toBe(false);
  });

  it("rejects input shorter than minimum length", () => {
    expect(
      analyzeRequestSchema.safeParse({ requestText: "Too short" }).success
    ).toBe(false);
  });

  it("rejects input exceeding maximum length", () => {
    expect(
      analyzeRequestSchema.safeParse({
        requestText: "a".repeat(MAX_REQUEST_LENGTH + 1),
      }).success
    ).toBe(false);
  });

  it("rejects extra unexpected fields (strict)", () => {
    expect(
      analyzeRequestSchema.safeParse({
        requestText: "Build a valid 3-page website.",
        role: "admin",
      }).success
    ).toBe(false);
  });
});
