// ============================================================
// lib/__test_imports__.ts
// Quick verification that all imports work correctly
// This file is only for debugging, not part of the app
// ============================================================

import { pdfChunks } from "../data/pdfChunks";
import { algomaSourceChunks } from "../data/algomaSources";
import { searchPdfEvidence, searchAlgomaEvidence } from "./knowledgeBaseSearch";
import { detectIntent } from "./intentClassifier";
import { generateGroundedAnswer } from "./responseBuilder";

export function testImports() {
  console.log("✓ pdfChunks loaded:", pdfChunks.length, "chunks");
  console.log("✓ algomaSourceChunks loaded:", algomaSourceChunks.length, "chunks");

  // Test intent detection
  const testQuestion = "What scholarships are available?";
  const intent = detectIntent(testQuestion);
  console.log("✓ detectIntent works:", intent);

  // Test PDF search
  const pdfResults = searchPdfEvidence(testQuestion, intent.intent, { transcript: null, financialAid: null });
  console.log("✓ searchPdfEvidence works:", pdfResults.length, "results");

  // Test Algoma search
  const algomaResults = searchAlgomaEvidence(testQuestion, intent.intent);
  console.log("✓ searchAlgomaEvidence works:", algomaResults.length, "results");

  // Test answer generation
  const answer = generateGroundedAnswer(
    testQuestion,
    intent.intent,
    pdfResults,
    algomaResults,
    { transcript: null, financialAid: null }
  );
  console.log("✓ generateGroundedAnswer works, answer length:", answer.length);
  console.log("Generated answer:", answer.substring(0, 200), "...");

  return true;
}
