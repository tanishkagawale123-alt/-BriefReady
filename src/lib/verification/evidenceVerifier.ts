import type { Evidence, Finding } from "@/types/briefready";

/**
 * Verifies a quote against the unmodified original client request.
 *
 * Strategy:
 * 1. Missing / null / empty quote -> `not_applicable` (or `unverified` if caller expected evidence).
 * 2. Exact substring match -> `verified` with accurate `startIndex` & `endIndex`.
 * 3. Case-insensitive + whitespace-collapsed match -> `fuzzy_verified` mapped back to
 *    accurate original string indices.
 * 4. Otherwise -> `unverified` with null indices (never fabricates or substitutes quotes).
 */
export function verifyEvidenceQuote(
  originalRequest: string,
  quote: string | null | undefined,
  options: { expectQuote?: boolean } = {}
): Evidence {
  const cleaned = quote?.trim() ?? "";

  if (!cleaned) {
    return {
      quote: null,
      startIndex: null,
      endIndex: null,
      verificationStatus: options.expectQuote ? "unverified" : "not_applicable",
    };
  }

  // 1. Exact substring match
  const exactIndex = originalRequest.indexOf(cleaned);
  if (exactIndex !== -1) {
    return {
      quote: cleaned,
      startIndex: exactIndex,
      endIndex: exactIndex + cleaned.length,
      verificationStatus: "verified",
    };
  }

  // 2. Normalized match (case-insensitive + collapsed whitespace) with original index mapping
  const { normalized: normSource, indexMap } =
    normalizeWithIndexMap(originalRequest);
  const normQuote = cleaned.toLowerCase().replace(/\s+/g, " ");

  const normIndex = normSource.indexOf(normQuote);
  if (normIndex !== -1 && normQuote.length > 0) {
    const startIndex = indexMap[normIndex] ?? null;
    const endMapIdx = normIndex + normQuote.length - 1;
    const endIndex =
      endMapIdx < indexMap.length ? indexMap[endMapIdx] + 1 : null;

    if (startIndex !== null && endIndex !== null && endIndex > startIndex) {
      return {
        quote: originalRequest.slice(startIndex, endIndex),
        startIndex,
        endIndex,
        verificationStatus: "fuzzy_verified",
      };
    }
  }

  // 3. Could not verify — never claim it is verified
  return {
    quote: cleaned,
    startIndex: null,
    endIndex: null,
    verificationStatus: "unverified",
  };
}

/**
 * Collapses consecutive whitespace into single spaces and lowercases text
 * while recording each normalized character's original index.
 */
function normalizeWithIndexMap(input: string): {
  normalized: string;
  indexMap: number[];
} {
  let normalized = "";
  const indexMap: number[] = [];
  let inWhitespace = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      if (!inWhitespace && normalized.length > 0) {
        normalized += " ";
        indexMap.push(i);
        inWhitespace = true;
      }
    } else {
      normalized += ch.toLowerCase();
      indexMap.push(i);
      inWhitespace = false;
    }
  }

  // Trim trailing whitespace if present
  if (normalized.endsWith(" ")) {
    normalized = normalized.slice(0, -1);
    indexMap.pop();
  }

  return { normalized, indexMap };
}

/**
 * Applies Evidence Lens verification to a finding.
 * If a `confirmed` finding has `unverified` evidence, it is downgraded to `unclear`
 * so unverified AI claims are never presented as confirmed client decisions.
 */
export function verifyFindingEvidence(
  originalRequest: string,
  finding: Omit<Finding, "evidence"> & { evidenceQuote: string | null }
): Finding {
  const { evidenceQuote, ...rest } = finding;

  if (rest.status === "missing") {
    return {
      ...rest,
      evidence: {
        quote: null,
        startIndex: null,
        endIndex: null,
        verificationStatus: "not_applicable",
      },
    };
  }

  const evidence = verifyEvidenceQuote(originalRequest, evidenceQuote, {
    expectQuote: rest.status === "confirmed",
  });

  if (
    rest.status === "confirmed" &&
    evidence.verificationStatus === "unverified"
  ) {
    return {
      ...rest,
      status: "unclear",
      reason: `${rest.reason} (Downgraded to unclear: evidence quote could not be verified verbatim in the original request.)`,
      evidence,
    };
  }

  return {
    ...rest,
    evidence,
  };
}
