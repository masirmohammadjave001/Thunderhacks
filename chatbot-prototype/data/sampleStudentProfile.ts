// ============================================================
// data/sampleStudentProfile.ts
// Mock student profile derived from transcript context.
// Used for personalized chatbot responses in Mode B.
// ============================================================

import { StudentProfile } from "../types/chatbot";

export const sampleStudentProfile: StudentProfile = {
  studentId: "AU-2024-0042",
  studentName: "Alex Rivera",
  program: "Bachelor of Computer Science",
  year: 2,
  gpa: 3.6,
  enrollmentStatus: "full-time",
  financialNeedFlag: true,
  completedCourseCodes: [
    "COSC 1701",
    "COSC 1702",
    "MATH 1051",
    "ENGL 1000",
    "COSC 1703",
    "COSC 2711",
    "MATH 1052",
    "STAT 2801",
  ],
  currentTerm: "Fall 2024",
};
