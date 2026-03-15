// ============================================================
// lib/chatbot.ts
// Orchestration layer: wires intent → search → response.
// ============================================================

import {
  DocumentState,
  ChatMessage,
  hasAnyDocument,
  IntentResult,
  ChatMode,
  EvidenceResult,
} from "../types/chatbot";
import { detectIntent } from "./intentClassifier";
import { searchAlgomaEvidence, searchPdfEvidence } from "./knowledgeBaseSearch";
import { generateGroundedAnswer } from "./responseBuilder";

let messageIdCounter = 1;

function uid(): string {
  return `msg-${Date.now()}-${messageIdCounter++}`;
}

export function createUserMessage(text: string): ChatMessage {
  return { id: uid(), role: "user", content: text, timestamp: new Date() };
}

export function createSystemMessage(text: string): ChatMessage {
  return { id: uid(), role: "system", content: text, timestamp: new Date() };
}

export function processQuestion(
  question: string,
  docs: DocumentState
): ChatMessage {
  return processQuestionDetailed(question, docs).reply;
}

export interface ProcessedQuestionResult {
  reply: ChatMessage;
  intentResult: IntentResult;
  pdfEvidence: EvidenceResult[];
  algomaEvidence: EvidenceResult[];
  mode: ChatMode;
}

export function processQuestionDetailed(
  question: string,
  docs: DocumentState
): ProcessedQuestionResult {
  console.log("[chatbot:processQuestionDetailed] Processing:", question.substring(0, 50));
  const intentResult = detectIntent(question);
  console.log("[chatbot:intentDetected]", intentResult.intent, intentResult.confidence);
  const pdfEvidence = searchPdfEvidence(question, intentResult.intent, docs);
  console.log("[chatbot:pdfEvidence] Found", pdfEvidence.length, "results");
  const algomaEvidence = searchAlgomaEvidence(question, intentResult.intent);
  console.log("[chatbot:algomaEvidence] Found", algomaEvidence.length, "results");
  const answer = generateGroundedAnswer(
    question,
    intentResult.intent,
    pdfEvidence,
    algomaEvidence,
    docs
  );
  console.log("[chatbot:answerGenerated] Length", answer.length);

  const mode: ChatMode = hasAnyDocument(docs) ? "personalized" : "general";

  return {
    reply: {
      id: uid(),
      role: "assistant",
      content: answer,
      timestamp: new Date(),
      mode,
    },
    intentResult,
    pdfEvidence,
    algomaEvidence,
    mode,
  };
}

export function getGreetingMessage(): ChatMessage {
  return {
    id: uid(),
    role: "assistant",
    content: [
      "[ANSWER]",
      "👋 Hi! I'm your Algoma University Student Advisor assistant.",
      "",
      "I can help with scholarships, financial aid, course planning, registrar services, and academic advising.",
      "[DOCUMENT]",
      "No documents loaded yet — answers will use general Algoma guidance.",
      "[KNOWLEDGE]",
      "I'll surface official Algoma guidance when available.",
      "[NEXTSTEP]",
      "Try a quick prompt below or type your own question to get started.",
    ].join("\n"),
    timestamp: new Date(),
    mode: "general",
  };
}

export function getQuickPrompts(): string[] {
  return [
    "What scholarships are available at Algoma?",
    "How do I apply for financial aid or OSAP?",
    "What courses can I take next semester?",
    "How do I request an official transcript?",
    "Do I qualify for a continuing award?",
    "Where do I get academic advising?",
  ];
}
