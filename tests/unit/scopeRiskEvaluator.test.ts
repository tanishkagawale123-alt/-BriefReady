import { describe, expect, it } from "vitest";
import { evaluateScopeRisk } from "@/lib/analysis/scopeRiskEvaluator";
import { detectDeterministicContradictions } from "@/lib/verification/contradictionDetector";

describe("scopeRiskEvaluator", () => {
  const demo =
    "Build a modern 5-page website quickly. Keep it strictly 3 pages and do not include payments.";

  it("deterministically flags vague terms not already reported by LLM", () => {
    const contradictions = detectDeterministicContradictions(demo);
    const assessment = evaluateScopeRisk({
      originalRequest: demo,
      findings: [],
      contradictions,
      missingDecisions: [],
    });

    expect(assessment.level).toBe("high");
    expect(assessment.vagueFindings.map((f) => f.id)).toContain(
      "finding-vague-modern"
    );
    expect(assessment.vagueFindings.map((f) => f.id)).toContain(
      "finding-vague-quickly"
    );
    expect(
      assessment.vagueFindings.every(
        (f) => f.status === "unclear" && f.evidence.verificationStatus === "verified"
      )
    ).toBe(true);
    expect(assessment.reasons.length).toBeGreaterThanOrEqual(2);
  });

  it("does not duplicate vague terms already flagged as unclear", () => {
    const assessment = evaluateScopeRisk({
      originalRequest: "Build a modern website quickly.",
      findings: [
        {
          id: "llm-modern",
          field: "design",
          label: "Design Direction",
          status: "unclear",
          value: "modern",
          evidence: {
            quote: "modern",
            startIndex: 8,
            endIndex: 14,
            verificationStatus: "verified",
          },
          reason: "Subjective term.",
          provenance: "client_request",
        },
      ],
      contradictions: [],
      missingDecisions: [],
    });

    expect(
      assessment.vagueFindings.some((f) => f.id === "finding-vague-modern")
    ).toBe(false);
    expect(
      assessment.vagueFindings.some((f) => f.id === "finding-vague-quickly")
    ).toBe(true);
    expect(assessment.level).toBe("medium");
  });

  it("escalates risk to high when unverified evidence is present", () => {
    const assessment = evaluateScopeRisk({
      originalRequest: "Build a 3-page website.",
      findings: [
        {
          id: "f-unverified",
          field: "features",
          label: "Dark Mode",
          status: "unclear",
          value: "Dark mode",
          evidence: {
            quote: "dark mode",
            startIndex: null,
            endIndex: null,
            verificationStatus: "unverified",
          },
          reason: "Unverified quote.",
          provenance: "client_request",
        },
      ],
      contradictions: [],
      missingDecisions: [],
    });

    expect(assessment.level).toBe("high");
    expect(assessment.reasons.some((r) => r.includes("unverified"))).toBe(true);
  });
});
