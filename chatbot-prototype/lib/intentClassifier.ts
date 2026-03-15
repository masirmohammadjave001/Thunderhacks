// ============================================================
// lib/intentClassifier.ts
// Keyword-based intent classification for MVP.
// Detects which Algoma support domain a question belongs to.
// ============================================================

import { Intent, IntentResult } from "../types/chatbot";

/** Keyword map from intent → list of trigger words/phrases */
const INTENT_KEYWORDS: Record<Intent, string[]> = {
  scholarship: [
    "scholarship",
    "award",
    "bursary",
    "merit",
    "entrance award",
    "continuing scholarship",
    "indigenous scholarship",
    "recognition award",
    "academic award",
  ],
  financialAid: [
    "osap",
    "financial aid",
    "financial help",
    "student loan",
    "bursary",
    "grant",
    "funding",
    "money",
    "afford",
    "cost",
    "fees",
    "tuition help",
    "work study",
    "financial hardship",
    "debt",
    "financial need",
    "emergency fund",
  ],
  courses: [
    "course",
    "class",
    "register",
    "enroll",
    "enrol",
    "drop",
    "add course",
    "timetable",
    "schedule",
    "credit",
    "elective",
    "major",
    "program",
    "degree",
    "graduation",
    "what should i take",
    "next course",
    "course plan",
  ],
  prerequisites: [
    "prerequisite",
    "prereq",
    "before taking",
    "required before",
    "antirequisite",
    "corequisite",
    "waiver",
    "override",
    "permission",
    "can i take",
    "am i eligible for",
  ],
  registrar: [
    "transcript",
    "official transcript",
    "enrolment confirmation",
    "enrollment confirmation",
    "proof of enrollment",
    "registrar",
    "academic record",
    "letter",
    "verification",
    "important dates",
    "deadline",
    "withdraw deadline",
    "semester dates",
    "exam schedule",
  ],
  advising: [
    "advisor",
    "advising",
    "academic advisor",
    "counsellor",
    "counselor",
    "appointment",
    "academic help",
    "study plan",
    "accessibility",
    "accommodation",
    "disability",
    "mental health",
    "learning support",
  ],
  documents: [
    "upload",
    "document",
    "submit",
    "portal",
    "self-service",
    "my file",
    "my transcript",
    "my record",
    "my profile",
    "based on my",
    "my gpa",
    "my courses",
    "my grades",
  ],
  unknown: [],
};

/**
 * Classifies the intent of a user question using keyword matching.
 * Returns the most likely intent and supporting metadata.
 */
export function detectIntent(question: string): IntentResult {
  const normalized = question.toLowerCase();

  // Track scores per intent
  const scores: Partial<Record<Intent, number>> = {};
  const matchedKeywordMap: Partial<Record<Intent, string[]>> = {};

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS) as [
    Intent,
    string[]
  ][]) {
    if (intent === "unknown") continue;

    const matches = keywords.filter((kw) => normalized.includes(kw));
    if (matches.length > 0) {
      scores[intent] = matches.length;
      matchedKeywordMap[intent] = matches;
    }
  }

  // Find the highest-scoring intent
  let bestIntent: Intent = "unknown";
  let bestScore = 0;

  for (const [intent, score] of Object.entries(scores) as [Intent, number][]) {
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent;
    }
  }

  const matched = matchedKeywordMap[bestIntent] ?? [];

  return {
    intent: bestIntent,
    confidence: bestScore >= 2 ? "high" : bestScore === 1 ? "medium" : "low",
    matchedKeywords: matched,
  };
}
