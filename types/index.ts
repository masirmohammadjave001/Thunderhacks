/**
 * Core TypeScript types and interfaces for CampusIQ
 * Shared across all layers of the application
 */

export type EventType = 'assignment' | 'exam' | 'class' | 'work_shift' | 'scholarship' | 'tuition' | 'meeting' | 'financial' | 'other';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface ExtractedEvent {
  id?: string;
  title: string;
  type: EventType;
  date: string; // ISO date string
  time?: string; // HH:mm format
  description: string;
  confidence: number; // 0-100
  sourceSnippet: string; // The text from the document that mentions this event
  sourceDocument: string; // Document ID or name
}

export interface ApprovedEvent extends ExtractedEvent {
  id: string;
  userId: string;
  documentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  userId: string;
  filename: string;
  fileType: 'pdf' | 'text' | 'pasted';
  content: string; // Full document text
  uploadedAt: string;
  processedAt?: string;
  status: 'uploaded' | 'processing' | 'processed' | 'error';
  errorMessage?: string;
}

export interface ExtractionResult {
  documentId: string;
  events: ExtractedEvent[];
  extractedAt: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

export interface QuestionnaireAnswer {
  id: string;
  userId: string;
  questionnaireId: string;
  questionId: string;
  question: string;
  answer: string;
  confidence: number;
  evidenceSnippet: string;
  sourceDocument: string;
  status: ApprovalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StudentRiskProfile {
  id: string;
  userId: string;
  overallRisk: RiskLevel;
  academicRisk: RiskLevel;
  financialRisk: RiskLevel;
  wellnessRisk: RiskLevel;
  riskFactors: string[];
  recommendedActions: string[];
  calculatedAt: string;
  updatedAt: string;
}

export interface DashboardEvent {
  id: string;
  title: string;
  type: EventType;
  date: string;
  time?: string;
  daysUntil: number;
  isHighPriority: boolean;
}

export interface AIInsight {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  actionItems: string[];
}

export interface User {
  id: string;
  email: string;
  fullName?: string;
  universityName?: string;
  studentId?: string;
  role: 'student' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface QuestionnaireConfig {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface Question {
  id: string;
  text: string;
  expectedAnswerGuidelines: string;
  requiredDocumentTypes?: string[];
}

export interface Course {
  id: string;
  userId: string;
  courseCode: string;
  courseName: string;
  instructor?: string;
  credits?: number;
  schedule?: string; // e.g. "MWF 10:00–11:30"
  room?: string;
  color: string; // hex
  createdAt: string;
  updatedAt: string;
}
