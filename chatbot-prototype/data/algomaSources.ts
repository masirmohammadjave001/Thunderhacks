// ============================================================
// data/algomaSources.ts
// Curated mock excerpts from official Algoma pages. Structured
// for grounded retrieval inside the standalone prototype.
// ============================================================

import { EvidenceChunk } from "../types/chatbot";

export const algomaSourceChunks: EvidenceChunk[] = [
  // Scholarships / Financial Aid
  {
    id: "algoma-aid-1",
    title: "Algoma Continuing Scholarships",
    category: "scholarship",
    type: "algoma-official",
    sourceLabel: "Algoma Awards & Financial Aid (mock excerpt)",
    text:
      "Continuing scholarships require a minimum 3.7 cumulative GPA and full-time enrollment in the previous academic year. Awards are assessed each spring using official transcripts; no separate application is required.",
  },
  {
    id: "algoma-aid-2",
    title: "Need-Based Bursaries",
    category: "financialAid",
    type: "algoma-official",
    sourceLabel: "Financial Aid Office – Bursaries (mock excerpt)",
    text:
      "Bursaries are need-based and do not require repayment. Applicants must demonstrate financial need and be registered at least half-time. Applications are reviewed on a rolling basis; documentation may be requested.",
  },
  {
    id: "algoma-aid-3",
    title: "Work-Study Program",
    category: "financialAid",
    type: "algoma-official",
    sourceLabel: "Student Employment – Work-Study (mock excerpt)",
    text:
      "Work-Study provides on-campus part-time employment for students with financial need. Eligibility is linked to OSAP or equivalent demonstrated need. Positions are posted on the student job board each term.",
  },

  // Course Planning / Prerequisites
  {
    id: "algoma-course-1",
    title: "Academic Calendar – COSC Prerequisites",
    category: "prerequisites",
    type: "algoma-official",
    sourceLabel: "Academic Calendar (mock excerpt)",
    text:
      "COSC 3002 Database Systems requires OOP (COSC 2711) and Data Structures (COSC 1703). COSC 3001 Software Engineering requires Data Structures (COSC 1703). Upper-year AI/ML electives list Statistics (STAT 2801) as a prerequisite.",
  },
  {
    id: "algoma-course-2",
    title: "Registration Timeline",
    category: "courses",
    type: "algoma-official",
    sourceLabel: "Registrar – Registration (mock excerpt)",
    text:
      "Registration opens in tiers starting in June for Fall and March for Spring/Summer. Students must clear holds and meet prerequisites before adding courses in Self-Service.",
  },

  // Registrar / Transcript / Enrolment
  {
    id: "algoma-reg-1",
    title: "Official Transcript Requests",
    category: "registrar",
    type: "algoma-official",
    sourceLabel: "Registrar – Transcripts (mock excerpt)",
    text:
      "Official transcripts are ordered through Self-Service or in person at the Registrar. Processing takes 3–5 business days. Electronic delivery and sealed paper copies are available for a fee.",
  },
  {
    id: "algoma-reg-2",
    title: "Enrolment Confirmation Letters",
    category: "registrar",
    type: "algoma-official",
    sourceLabel: "Registrar – Enrolment Verification (mock excerpt)",
    text:
      "Enrolment confirmation letters can be downloaded instantly from Self-Service for most purposes. Signed/stamped copies can be requested for employers, OSAP, or sponsorships.",
  },

  // Advising / Student Services
  {
    id: "algoma-adv-1",
    title: "Academic Advising Appointments",
    category: "advising",
    type: "algoma-official",
    sourceLabel: "Advising Centre (mock excerpt)",
    text:
      "Academic Advisors help plan course sequencing, check prerequisites, and confirm graduation requirements. Students are encouraged to meet an advisor each year, especially before upper-year electives.",
  },
  {
    id: "algoma-adv-2",
    title: "Student Accessibility Services",
    category: "advising",
    type: "algoma-official",
    sourceLabel: "Accessibility Services (mock excerpt)",
    text:
      "Accessibility Services coordinates academic accommodations such as extra time, note-taking support, and reduced course load approvals. Registration with documentation is required before accommodations are issued.",
  },
];
