import { describe, expect, it } from "vitest";
import {
  deduplicateContradictions,
  detectDeterministicContradictions,
} from "@/lib/verification/contradictionDetector";

describe("contradictionDetector", () => {
  it("detects page-count contradiction in the primary demo scenario", () => {
    const text =
      "Build a modern 5-page website quickly. Keep it strictly 3 pages and do not include payments.";
    const result = detectDeterministicContradictions(text);
    const pageConflict = result.find((c) => c.field === "pages");

    expect(pageConflict).toBeDefined();
    expect(pageConflict?.severity).toBe("high");
    expect(pageConflict?.detectionSource).toBe("deterministic");
    expect(pageConflict?.suggestedQuestion).toBe(
      "Should the final website contain 3 pages or 5 pages?"
    );
    expect(pageConflict?.evidenceA.verificationStatus).toBe("verified");
    expect(pageConflict?.evidenceB.verificationStatus).toBe("verified");
  });

  it("detects deadline conflicts", () => {
    const text = "Please deliver in 10 days. Actually finish in 5 days.";
    const result = detectDeterministicContradictions(text);
    expect(result.some((c) => c.field === "deadlines")).toBe(true);
  });

  it("detects budget conflicts within the same currency only", () => {
    const sameCurrency = "Budget is ₹50,000, maximum ₹30,000.";
    expect(
      detectDeterministicContradictions(sameCurrency).some(
        (c) => c.field === "budget"
      )
    ).toBe(true);

    const diffCurrency = "Budget is $1,000 and reference quote was ₹50,000.";
    expect(
      detectDeterministicContradictions(diffCurrency).some(
        (c) => c.field === "budget"
      )
    ).toBe(false);
  });

  it("detects feature inclusion/exclusion conflicts", () => {
    const text = "Include online payments on checkout. Do not include payments.";
    const result = detectDeterministicContradictions(text);
    expect(result.some((c) => c.id === "det-contradiction-payments")).toBe(true);
  });

  it("does not flag a single exclusion as a contradiction", () => {
    const text = "Build a 3-page site and do not include payments.";
    const result = detectDeterministicContradictions(text);
    expect(result.length).toBe(0);
  });

  it("deduplicates matching contradictions and marks detectionSource as both", () => {
    const det = detectDeterministicContradictions(
      "Build a 5-page website. Keep it strictly 3 pages."
    )[0];
    const merged = deduplicateContradictions([
      det,
      { ...det, id: "llm-1", detectionSource: "llm" },
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0].detectionSource).toBe("both");
  });
});
