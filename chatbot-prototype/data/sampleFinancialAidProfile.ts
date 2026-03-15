// ============================================================
// data/sampleFinancialAidProfile.ts
// Mock financial aid profile for demo personalization.
// Represents the same student (Alex Rivera) from a financial aid
// application document perspective.
// ============================================================

import { FinancialAidProfile } from "../types/chatbot";

export const sampleFinancialAidProfile: FinancialAidProfile = {
  studentId: "AU-2024-0042",
  studentName: "Alex Rivera",
  osapApplicationStatus: "approved",
  financialNeedFlag: true,
  estimatedNeedLevel: "medium",
  bursaryEligibilityFlag: true,
  workStudyEligible: true,
  mockAnnualIncomeRange: "$25,000 – $35,000 (household)",
  dependents: 0,
  enrollmentStatus: "full-time",
  notes:
    "Student has approved OSAP funding. Eligible for institutional bursary review. Work-Study placement pending for Winter 2025.",
};
