// ============================================================
// types/chatbot.ts
// Central type definitions for the Algoma chatbot prototype.
// ============================================================

// ── Message ───────────────────────────────────────────────────
export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  mode?: "general" | "personalized";
}

// ── Student / Transcript ──────────────────────────────────────
export interface StudentProfile {
  studentId: string;
  studentName: string;
  program: string;
  year: number;
  gpa: number;
  completedCourseCodes: string[];
  currentTerm: string;
  enrollmentStatus: "full-time" | "part-time";
  financialNeedFlag: boolean;
}

// ── Financial Aid Profile ─────────────────────────────────────
export interface FinancialAidProfile {
  studentId: string;
  studentName: string;
  osapApplicationStatus: "not-applied" | "applied" | "approved" | "pending";
  financialNeedFlag: boolean;
  estimatedNeedLevel: "high" | "medium" | "low";
  bursaryEligibilityFlag: boolean;
  workStudyEligible: boolean;
  mockAnnualIncomeRange: string;
  dependents: number;
  enrollmentStatus: "full-time" | "part-time";
  notes: string;
}

// ── Document State ────────────────────────────────────────────
export interface DocumentState {
  transcript: StudentProfile | null;
  financialAid: FinancialAidProfile | null;
}

export function hasAnyDocument(docs: DocumentState): boolean {
  return docs.transcript !== null || docs.financialAid !== null;
}

export function getStudentName(docs: DocumentState): string | null {
  return docs.transcript?.studentName ?? docs.financialAid?.studentName ?? null;
}

// ── Knowledge Base ────────────────────────────────────────────
export type Intent =
  | "scholarship"
  | "financialAid"
  | "courses"
  | "prerequisites"
  | "registrar"
  | "advising"
  | "documents"
  | "unknown";

export interface KnowledgeEntry {
  id: string;
  title: string;
  category: Intent;
  keywords: string[];
  summary: string;
  nextStep: string;
  sourceLabel: string;
}

export interface KnowledgeSearchResult {
  entry: KnowledgeEntry;
  relevanceScore: number;
}

// ── Grounded evidence chunks (PDF + Algoma sources) ───────
export type SourceType = "uploaded" | "algoma-official";

export interface EvidenceChunk {
  id: string;
  title: string;
  category: Intent;
  type: SourceType;
  text: string;
  sourceLabel: string;
}

export interface EvidenceResult {
  chunk: EvidenceChunk;
  relevanceScore: number;
}

// ── Chatbot State ─────────────────────────────────────────────
export type ChatMode = "general" | "personalized";

export interface ChatbotState {
  messages: ChatMessage[];
  isOpen: boolean;
  isLoading: boolean;
  documentState: DocumentState;
}

// ── Legacy / Compatibility aliases ───────────────────────────
// StudentTranscript: rich course-level data (used by sampleTranscript.ts)
export interface CourseRecord {
  code: string;
  name?: string;
  title?: string;
  grade: string;
  credits: number;
  term: string;
  status?: string;
}

export interface StudentTranscript {
  studentId: string;
  studentName: string;
  program: string;
  year: number;
  gpa: number;
  totalCreditsCompleted: number;
  enrollmentStatus: "full-time" | "part-time";
  financialNeedFlag: boolean;
  courses: CourseRecord[];
}

// IntentResult: returned by detectIntent()
export interface IntentResult {
  intent: Intent;
  confidence: "high" | "medium" | "low";
  matchedKeywords: string[];
}
