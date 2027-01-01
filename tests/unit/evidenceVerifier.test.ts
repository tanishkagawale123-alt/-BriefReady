import { describe, expect, it } from "vitest";
import {
  verifyEvidenceQuote,
  verifyFindingEvidence,
} from "@/lib/verification/evidenceVerifier";

describe("evidenceVerifier", () => {
  const sample =
    "Build a modern 5-page website quickly. Keep it strictly 3 pages and do not include payments.";

  it("matches exact substrings with accurate indices", () => {
    const ev = verifyEvidenceQuote(sample, "5-page website");
    expect(ev.verificationStatus).toBe("verified");
    expect(ev.startIndex).toBe(15);
    expect(ev.endIndex).toBe(29);
    expect(sample.slice(ev.startIndex!, ev.endIndex!)).toBe("5-page website");
  });

  it("performs case-insensitive and whitespace-normalized fuzzy verification", () => {
    const noisy = "Build a   Modern\n5-page   website quickly.";
    const ev = verifyEvidenceQuote(noisy, "modern 5-page website");
    expect(ev.verificationStatus).toBe("fuzzy_verified");
    expect(ev.startIndex).not.toBeNull();
    expect(ev.endIndex).not.toBeNull();
    expect(noisy.slice(ev.startIndex!, ev.endIndex!)).toBe(
      "Modern\n5-page   website"
    );
  });

  it("rejects fabricated quotes as unverified", () => {
    const ev = verifyEvidenceQuote(sample, "Include Stripe checkout", {
      expectQuote: true,
    });
    expect(ev.verificationStatus).toBe("unverified");
    expect(ev.startIndex).toBeNull();
    expect(ev.endIndex).toBeNull();
  });

  it("returns not_applicable for missing findings", () => {
    const finding = verifyFindingEvidence(sample, {
      id: "f-missing",
      field: "budget",
      label: "Budget",
      status: "missing",
      value: null,
      evidenceQuote: "ignored quote",
      reason: "Budget not provided.",
      provenance: "system_check",
    });
    expect(finding.evidence.verificationStatus).toBe("not_applicable");
    expect(finding.evidence.quote).toBeNull();
    expect(finding.evidence.startIndex).toBeNull();
  });

  it("downgrades confirmed findings with unverified evidence to unclear", () => {
    const finding = verifyFindingEvidence(sample, {
      id: "f-fake",
      field: "features",
      label: "Dark Mode",
      status: "confirmed",
      value: "Dark mode required",
      evidenceQuote: "must have dark mode toggle",
      reason: "Claimed by AI.",
      provenance: "client_request",
    });
    expect(finding.status).toBe("unclear");
    expect(finding.evidence.verificationStatus).toBe("unverified");
  });
});
