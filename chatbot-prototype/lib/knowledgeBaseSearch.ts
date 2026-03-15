// ============================================================
// lib/knowledgeBaseSearch.ts
// Grounded retrieval over two source groups:
// 1) Uploaded PDFs (mocked structured chunks)
// 2) Official Algoma sources (mocked structured chunks)
// ============================================================

import { algomaSourceChunks } from "../data/algomaSources";
import { pdfChunks } from "../data/pdfChunks";
import { DocumentState, EvidenceResult, Intent, hasAnyDocument } from "../types/chatbot";

const INTENT_GROUPS: Record<Intent, Intent[]> = {
  scholarship: ["scholarship", "financialAid"],
  financialAid: ["scholarship", "financialAid"],
  courses: ["courses", "prerequisites"],
  prerequisites: ["courses", "prerequisites"],
  registrar: ["registrar", "documents"],
  advising: ["advising"],
  documents: ["registrar", "documents"],
  unknown: [],
};

export function searchPdfEvidence(
  question: string,
  intent: Intent,
  docs: DocumentState,
  topK = 2
): EvidenceResult[] {
  if (!hasAnyDocument(docs)) return [];
  return scoreChunks(question, intent, pdfChunks).slice(0, topK);
}

export function searchAlgomaEvidence(
  question: string,
  intent: Intent,
  topK = 2
): EvidenceResult[] {
  return scoreChunks(question, intent, algomaSourceChunks).slice(0, topK);
}

function scoreChunks(question: string, intent: Intent, chunks: typeof pdfChunks): EvidenceResult[] {
  if (!chunks || chunks.length === 0) return [];
  
  const normalized = question.toLowerCase();
  const tokens = normalized.split(/[^a-z0-9]+/).filter((t) => t.length > 2);
  const tokenSet = new Set(tokens);

  const results: EvidenceResult[] = [];
  for (const chunk of chunks) {
    if (!chunk) continue;
    
    let score = 0;
    if (chunk.category === intent) score += 6;
    if (INTENT_GROUPS[intent]?.includes(chunk.category)) score += 3;

    for (const word of chunk.text.toLowerCase().split(/[^a-z0-9]+/)) {
      if (word.length < 4) continue;
      if (tokenSet.has(word)) score += 1.5;
    }

    // Light boost for title keywords
    const titleWords = chunk.title.toLowerCase().split(/[^a-z0-9]+/);
    titleWords.forEach((w) => {
      if (w.length > 3 && tokenSet.has(w)) score += 1;
    });

    if (score > 0) results.push({ chunk, relevanceScore: Number(score.toFixed(2)) });
  }

  return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
}
