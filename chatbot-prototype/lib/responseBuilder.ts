// ============================================================
// lib/responseBuilder.ts
// Builds structured responses with explicit evidence from
// uploaded PDFs and Algoma sources.
// ============================================================

import { DocumentState, EvidenceResult, Intent, hasAnyDocument } from "../types/chatbot";

export function generateGroundedAnswer(
  question: string,
  intent: Intent,
  pdfEvidence: EvidenceResult[],
  algomaEvidence: EvidenceResult[],
  docs: DocumentState
): string {
  const isPersonalized = hasAnyDocument(docs);

  const answerText = buildMainAnswer(question, intent, isPersonalized, docs);
  const documentProof = buildEvidenceSection(pdfEvidence, "No personalized document evidence found. Load a transcript or financial aid profile and try again.");
  const algomaProof = buildEvidenceSection(algomaEvidence, "No Algoma source evidence found for this topic.");
  const nextStep = buildNextStep(intent, algomaEvidence, pdfEvidence);

  return [
    `[ANSWER]\n${answerText}`,
    `[DOCUMENT]\n${documentProof}`,
    `[KNOWLEDGE]\n${algomaProof}`,
    `[NEXTSTEP]\n${nextStep}`,
  ].join("\n");
}

// ── Answer text builders ──────────────────────────────────────

function buildMainAnswer(
  _question: string,
  intent: Intent,
  isPersonalized: boolean,
  docs: DocumentState
): string {
  // const q = question.toLowerCase(); // reserved for future intent refinement
  const transcript = docs.transcript;
  const aid = docs.financialAid;

  switch (intent) {
    case "scholarship":
      if (isPersonalized) {
        const parts: string[] = ["Algoma offers entrance scholarships, continuing awards, and bursaries."];
        if (transcript) {
          const gpaMet = transcript.gpa >= 3.7;
          parts.push(
            gpaMet
              ? `Your GPA (${transcript.gpa}) meets the 3.7 threshold for continuing awards — you may be competitive.`
              : `Your GPA (${transcript.gpa}) is ${(3.7 - transcript.gpa).toFixed(1)} below the 3.7 threshold for continuing awards. There may still be awards at a lower threshold.`
          );
          if (transcript.enrollmentStatus === "full-time")
            parts.push("Full-time status ✓ — most awards require this.");
        }
        if (aid) {
          if (aid.financialNeedFlag)
            parts.push("Your financial aid profile shows a medium-to-high need level, making need-based bursaries worth applying for.");
          if (aid.bursaryEligibilityFlag)
            parts.push("You appear eligible for institutional bursary consideration.");
          if (aid.workStudyEligible)
            parts.push("Work-Study placements are also available given your financial profile.");
        }
        return parts.join(" ");
      }
      return "Algoma University offers entrance scholarships for new students, continuing scholarships for academic performance, and financial need bursaries. Awards are renewable with a strong GPA and full-time enrollment. Contact the Financial Aid Office to review all options available each academic year.";

    case "financialAid":
      if (isPersonalized && aid) {
        const parts: string[] = [`Your OSAP application is ${formatOsap(aid.osapApplicationStatus)}.`];
        if (aid.financialNeedFlag)
          parts.push("Based on your profile, you qualify for need-based support review.");
        if (aid.bursaryEligibilityFlag)
          parts.push("You are flagged as eligible for institutional bursary funding.");
        parts.push("Visit the Financial Aid Office (Room LU 213) to confirm your options for this term.");
        return parts.join(" ");
      }
      return "Algoma University's Financial Aid Office provides OSAP guidance, emergency bursaries, work-study placements, and payment plan assistance. Visit LU 213 or go to myAlgoma portal to start an application.";

    case "courses":
    case "prerequisites":
      if (isPersonalized && transcript) {
        return `Based on your transcript (Year ${transcript.year}, GPA ${transcript.gpa}), you have completed ${transcript.completedCourseCodes.length} courses. See the document section below for suggested next-step courses based on your completed prerequisites. Always confirm with Academic Advising before registering.`;
      }
      return "Course selection depends on your program requirements and completed prerequisites. Review the Academic Calendar for prerequisite chains, and consult with Academic Advising at advising@algomau.ca before registering to ensure proper sequencing.";

    case "registrar":
      if (isPersonalized && transcript) {
        return `Your official enrollment records are held by the Registrar's Office. You can request an official transcript or enrollment confirmation for Student ID ${transcript.studentId} through the myAlgoma portal. Processing takes 3–5 business days for official sealed copies.`;
      }
      return "The Registrar's Office handles transcript requests, enrollment confirmations, name changes, and graduation applications. Access self-service options at myAlgoma or visit LU 104.";

    case "advising":
      return isPersonalized
        ? `Academic advising is available to help you plan the rest of your ${transcript ? transcript.program : "program"}. Book an appointment at advising@algomau.ca to discuss course selection and graduation requirements.`
        : "Algoma's Academic Advising services help students with program planning, course selection, and graduation requirements. Email advising@algomau.ca or visit in person to book an appointment.";

    case "documents":
      return "The Registrar's Office manages official academic documents including transcripts, enrollment letters, and credential verifications. Use the myAlgoma student portal for most self-service requests.";

    default:
      return "I can help with questions about Algoma University scholarships, financial aid, courses, prerequisites, registrar services, and academic advising. Please ask something in one of these areas and I will do my best to help.";
  }
}

function buildNextStep(
  intent: Intent,
  algomaEvidence: EvidenceResult[],
  pdfEvidence: EvidenceResult[]
): string {
  const candidate = algomaEvidence[0] ?? pdfEvidence[0];
  if (candidate) {
    const base = candidate.chunk.text.split(".")[0] ?? candidate.chunk.text;
    return `${base}. If you need help, contact the referenced office on that source.`;
  }

  const defaults: Record<Intent, string> = {
    scholarship: "Review scholarships in the myAlgoma portal and speak with the Awards/Financial Aid Office.",
    financialAid: "Visit Financial Aid (LU 213) or email financialaid@algomau.ca to review your options.",
    courses: "Open the Academic Calendar and confirm prerequisites, then register via Self-Service.",
    prerequisites: "Check prerequisite listings in the Academic Calendar and confirm with an Academic Advisor.",
    registrar: "Submit the request in Self-Service or visit the Registrar's Office (LU 104).",
    advising: "Book an appointment with Academic Advising at advising@algomau.ca.",
    documents: "Use the Self-Service Document Requests area for uploads or official copies.",
    unknown: "Reach out to Student Services at studentservices@algomau.ca for direction.",
  };
  return defaults[intent];
}

function buildEvidenceSection(evidence: EvidenceResult[], emptyText: string): string {
  if (!evidence || evidence.length === 0) return emptyText;
  return evidence
    .map((res) => {
      const { title, text, type, sourceLabel } = res.chunk;
      const sourceType = type === "uploaded" ? "Uploaded document" : "Algoma source";
      return `• ${title} (${sourceType}, ${sourceLabel})\n  "${text}"\n  [score ${res.relevanceScore}]`;
    })
    .join("\n\n");
}

function formatOsap(status: string): string {
  const map: Record<string, string> = {
    "not-applied": "not yet submitted",
    applied: "submitted and under review",
    approved: "approved",
    pending: "pending review",
  };
  return map[status] ?? status;
}
