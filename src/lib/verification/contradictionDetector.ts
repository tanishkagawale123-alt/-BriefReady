import type { Contradiction, Evidence } from "@/types/briefready";
import { verifyEvidenceQuote } from "@/lib/verification/evidenceVerifier";

interface NumericMention {
  value: number;
  quote: string;
  startIndex: number;
  qualifier?: "min" | "max" | "exact";
}

/**
 * Runs deterministic contradiction checks across high-value scope fields:
 * - Page count
 * - Delivery deadlines (day/week counts)
 * - Budget limits (currency-aware — never compares different currencies)
 * - Feature inclusion vs. exclusion (e.g., payments, authentication/login)
 */
export function detectDeterministicContradictions(
  originalRequest: string
): Contradiction[] {
  const contradictions: Contradiction[] = [];

  contradictions.push(...detectPageCountContradictions(originalRequest));
  contradictions.push(...detectDeadlineContradictions(originalRequest));
  contradictions.push(...detectBudgetContradictions(originalRequest));
  contradictions.push(...detectInclusionExclusionContradictions(originalRequest));

  return deduplicateContradictions(contradictions);
}

function makeEvidence(text: string, quote: string): Evidence {
  return verifyEvidenceQuote(text, quote, { expectQuote: true });
}

function detectPageCountContradictions(text: string): Contradiction[] {
  const regex =
    /\b(?:(strictly|exactly|only|max(?:imum)?|up to|at least|minimum|min)\s+)?(\d{1,3})\s*[-\s]?\s*pages?(?:\s+website|\s+site)?\b/gi;

  const mentions: NumericMention[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawQual = (match[1] ?? "").toLowerCase();
    const num = Number.parseInt(match[2], 10);
    if (!Number.isFinite(num) || num <= 0) continue;

    let qualifier: NumericMention["qualifier"] = "exact";
    if (["max", "maximum", "up to"].includes(rawQual)) qualifier = "max";
    else if (["at least", "minimum", "min"].includes(rawQual)) qualifier = "min";

    mentions.push({
      value: num,
      quote: match[0].trim(),
      startIndex: match.index,
      qualifier,
    });
  }

  if (mentions.length < 2) return [];

  for (let i = 0; i < mentions.length; i += 1) {
    for (let j = i + 1; j < mentions.length; j += 1) {
      const a = mentions[i];
      const b = mentions[j];
      if (a.value === b.value) continue;

      const isMinMaxConflict =
        (a.qualifier === "min" && b.qualifier === "max" && a.value > b.value) ||
        (b.qualifier === "min" && a.qualifier === "max" && b.value > a.value);
      const isExactConflict =
        a.qualifier === "exact" || b.qualifier === "exact";

      if (isMinMaxConflict || isExactConflict) {
        const sortedValues = [a.value, b.value].sort((x, y) => x - y);
        return [
          {
            id: "det-contradiction-page-count",
            field: "pages",
            title: "Conflicting Page Count",
            description: `The request specifies both ${a.value} pages ("${a.quote}") and ${b.value} pages ("${b.quote}"). Development scope cannot be finalized until one page count is confirmed.`,
            severity: "high",
            evidenceA: makeEvidence(text, a.quote),
            evidenceB: makeEvidence(text, b.quote),
            relatedFindingIds: ["finding-pages-conflict"],
            detectionSource: "deterministic",
            suggestedQuestion: `Should the final website contain ${sortedValues[0]} pages or ${sortedValues[1]} pages?`,
          },
        ];
      }
    }
  }

  return [];
}

function detectDeadlineContradictions(text: string): Contradiction[] {
  const regex =
    /\b(?:in|within|deliver in|finish in|ready in|deadline of)\s+(\d{1,3})\s*(days?|weeks?)\b/gi;

  const mentions: Array<{ days: number; quote: string }> = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const qty = Number.parseInt(match[1], 10);
    const unit = match[2].toLowerCase();
    const days = unit.startsWith("week") ? qty * 7 : qty;
    mentions.push({ days, quote: match[0].trim() });
  }

  if (mentions.length < 2) return [];

  for (let i = 0; i < mentions.length; i += 1) {
    for (let j = i + 1; j < mentions.length; j += 1) {
      if (mentions[i].days !== mentions[j].days) {
        return [
          {
            id: "det-contradiction-deadline",
            field: "deadlines",
            title: "Conflicting Delivery Timeline",
            description: `The request mentions conflicting timeframes: "${mentions[i].quote}" (${mentions[i].days} days) and "${mentions[j].quote}" (${mentions[j].days} days).`,
            severity: "high",
            evidenceA: makeEvidence(text, mentions[i].quote),
            evidenceB: makeEvidence(text, mentions[j].quote),
            relatedFindingIds: ["finding-deadline-conflict"],
            detectionSource: "deterministic",
            suggestedQuestion: `Which delivery timeframe is firm: "${mentions[i].quote}" or "${mentions[j].quote}"?`,
          },
        ];
      }
    }
  }

  return [];
}

function detectBudgetContradictions(text: string): Contradiction[] {
  const regex =
    /(?:(budget|max(?:imum)?|limit|under|up to)\s*(?:of|is|:)?\s*)?(₹|rs\.?|inr|\$|usd|€|eur)\s*([\d,]+(?:\.\d{1,2})?)/gi;

  const mentions: Array<{ currency: string; amount: number; quote: string }> =
    [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawCurrency = match[2].toLowerCase();
    let currency = "UNKNOWN";
    if (["₹", "rs", "rs.", "inr"].includes(rawCurrency)) currency = "INR";
    else if (["$", "usd"].includes(rawCurrency)) currency = "USD";
    else if (["€", "eur"].includes(rawCurrency)) currency = "EUR";

    const amount = Number.parseFloat(match[3].replace(/,/g, ""));
    if (!Number.isFinite(amount) || amount <= 0) continue;

    mentions.push({ currency, amount, quote: match[0].trim() });
  }

  if (mentions.length < 2) return [];

  for (let i = 0; i < mentions.length; i += 1) {
    for (let j = i + 1; j < mentions.length; j += 1) {
      const a = mentions[i];
      const b = mentions[j];
      // Never compare different currencies as conflicting equivalents
      if (a.currency !== b.currency) continue;
      if (a.amount !== b.amount) {
        return [
          {
            id: "det-contradiction-budget",
            field: "budget",
            title: "Conflicting Budget Limits",
            description: `The request specifies two different ${a.currency} budget amounts: "${a.quote}" and "${b.quote}".`,
            severity: "high",
            evidenceA: makeEvidence(text, a.quote),
            evidenceB: makeEvidence(text, b.quote),
            relatedFindingIds: ["finding-budget-conflict"],
            detectionSource: "deterministic",
            suggestedQuestion: `Which ${a.currency} budget limit applies: ${a.amount.toLocaleString()} or ${b.amount.toLocaleString()}?`,
          },
        ];
      }
    }
  }

  return [];
}

function detectInclusionExclusionContradictions(text: string): Contradiction[] {
  const topics: Array<{
    key: string;
    label: string;
    includeRegex: RegExp;
    excludeRegex: RegExp;
    question: string;
  }> = [
    {
      key: "payments",
      label: "Payments",
      includeRegex:
        /\b(?:include|add|support|enable|need|with)\s+(?:online\s+)?payments?\b/i,
      excludeRegex:
        /\b(?:do not|don't|no|without|exclude)\s+(?:include\s+)?(?:online\s+)?payments?\b/i,
      question: "Should payment functionality be included in or excluded from this project?",
    },
    {
      key: "auth",
      label: "Authentication / Login",
      includeRegex:
        /\b(?:include|add|support|enable|need|with)\s+(?:user\s+)?(?:auth(?:entication)?|login(?:\s+system)?|sign\s*in)\b/i,
      excludeRegex:
        /\b(?:do not|don't|no|without|exclude)\s+(?:include\s+)?(?:user\s+)?(?:auth(?:entication)?|login(?:\s+system)?|sign\s*in)\b/i,
      question: "Should user login/authentication be included in or excluded from this project?",
    },
  ];

  const found: Contradiction[] = [];

  for (const topic of topics) {
    const inc = text.match(topic.includeRegex);
    const exc = text.match(topic.excludeRegex);
    if (inc && exc) {
      // Guard against overlapping match where "do not include payments" matches both
      const incStart = inc.index ?? 0;
      const excStart = exc.index ?? 0;
      const excEnd = excStart + exc[0].length;
      if (incStart >= excStart && incStart < excEnd) continue;

      found.push({
        id: `det-contradiction-${topic.key}`,
        field: "features",
        title: `Conflicting ${topic.label} Requirement`,
        description: `The request both asks to include ("${inc[0]}") and exclude ("${exc[0]}") ${topic.label.toLowerCase()}.`,
        severity: "high",
        evidenceA: makeEvidence(text, inc[0]),
        evidenceB: makeEvidence(text, exc[0]),
        relatedFindingIds: [`finding-${topic.key}-conflict`],
        detectionSource: "deterministic",
        suggestedQuestion: topic.question,
      });
    }
  }

  return found;
}

export function deduplicateContradictions(
  contradictions: Contradiction[]
): Contradiction[] {
  const byFieldAndKey = new Map<string, Contradiction>();

  for (const item of contradictions) {
    const key = `${item.field}::${item.title.toLowerCase().trim()}`;
    const existing = byFieldAndKey.get(key);
    if (!existing) {
      byFieldAndKey.set(key, item);
    } else if (existing.detectionSource !== item.detectionSource) {
      byFieldAndKey.set(key, {
        ...existing,
        detectionSource: "both",
        severity:
          existing.severity === "high" || item.severity === "high"
            ? "high"
            : existing.severity,
      });
    }
  }

  return Array.from(byFieldAndKey.values());
}
