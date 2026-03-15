// ============================================================
// data/pdfChunks.ts
// Mocked structured text chunks that represent uploaded PDFs /
// documents (e.g., transcript, financial aid letter). These are
// used only inside the standalone prototype for grounded answers.
// ============================================================

import { EvidenceChunk } from "../types/chatbot";

export const pdfChunks: EvidenceChunk[] = [
  {
    id: "pdf-transcript-1",
    title: "Uploaded Transcript – Alex Rivera",
    category: "courses",
    type: "uploaded",
    sourceLabel: "Uploaded student transcript (mock)",
    text:
      "Student: Alex Rivera. Program: BCS. GPA: 3.6. Completed: COSC 1701, COSC 1702, COSC 1703 Data Structures, COSC 2711 OOP, STAT 2801 Probability & Statistics, MATH 1051/1052 Calculus I & II. In progress: COSC 2712 Algorithms, COSC 2713 Computer Organization.",
  },
  {
    id: "pdf-transcript-2",
    title: "Uploaded Transcript – Award Standing",
    category: "scholarship",
    type: "uploaded",
    sourceLabel: "Uploaded student transcript (mock)",
    text:
      "Cumulative GPA 3.6 on full-time load (30 credits completed). Meets most continuing scholarship full-time criteria; slightly below 3.7 GPA threshold for top tier awards.",
  },
  {
    id: "pdf-financial-1",
    title: "Uploaded Financial Aid Profile",
    category: "financialAid",
    type: "uploaded",
    sourceLabel: "Uploaded financial aid statement (mock)",
    text:
      "OSAP status: Approved. Estimated need level: Medium. Bursary eligibility: Yes. Work-Study eligible. Household income range: $25k–35k. Enrollment: Full-time.",
  },
  {
    id: "pdf-financial-2",
    title: "Uploaded Financial Aid Notes",
    category: "financialAid",
    type: "uploaded",
    sourceLabel: "Uploaded financial aid statement (mock)",
    text:
      "Student flagged for institutional bursary review. Work-Study placement can start Winter 2025 pending job match.",
  },
  {
    id: "pdf-registrar-1",
    title: "Uploaded Enrollment Letter",
    category: "registrar",
    type: "uploaded",
    sourceLabel: "Uploaded registrar PDF (mock)",
    text:
      "Enrollment confirmation: Full-time, Fall 2024. Student ID: AU-2024-0042. Program: Bachelor of Computer Science. Request date: Aug 15, 2024.",
  },
  {
    id: "pdf-advising-1",
    title: "Uploaded Advising Notes",
    category: "advising",
    type: "uploaded",
    sourceLabel: "Uploaded advising notes (mock)",
    text:
      "Advisor recommends Algorithms (COSC 2712) and Database Systems (COSC 3002) next. Reminded to verify prerequisites and keep GPA ≥3.7 for continuing awards.",
  },
];
