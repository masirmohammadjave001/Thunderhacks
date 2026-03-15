// ============================================================
// data/algomaKnowledge.ts
// Mock Algoma University Knowledge Base
// Based on publicly-known university support structures.
// DO NOT use live web scraping - this is mock data only.
// ============================================================

import { KnowledgeEntry } from "../types/chatbot";

export const algomaKnowledgeBase: KnowledgeEntry[] = [
  // ── SCHOLARSHIPS ─────────────────────────────────────────
  {
    id: "sch-001",
    title: "Entrance Scholarship",
    category: "scholarship",
    keywords: [
      "entrance scholarship",
      "admission award",
      "incoming student",
      "new student",
      "first year award",
      "admission scholarship",
    ],
    summary:
      "Algoma University offers entrance scholarships to new students based on their final high school average. Awards typically range from $1,000 to $4,000 and are automatically considered at time of admission.",
    nextStep:
      "No separate application is required. Ensure your admission average is submitted accurately. Contact the Awards Office to confirm your scholarship status.",
    sourceLabel: "Algoma University – Awards & Financial Aid Office",
  },
  {
    id: "sch-002",
    title: "Continuing Student Scholarship",
    category: "scholarship",
    keywords: [
      "continuing scholarship",
      "returning student award",
      "academic achievement",
      "gpa award",
      "maintain scholarship",
      "renewal",
      "annual award",
    ],
    summary:
      "Returning students with a GPA of 3.7 or above may be eligible for continuing scholarships. These are reviewed at the end of each academic year based on full-time enrollment and credit completion.",
    nextStep:
      "Maintain a GPA of 3.7+ and full-time enrollment. Awards are automatically reviewed. Check your student portal for award notifications each May.",
    sourceLabel: "Algoma University – Student Awards Policy",
  },
  {
    id: "sch-003",
    title: "Indigenous Student Scholarship",
    category: "scholarship",
    keywords: [
      "indigenous",
      "first nations",
      "métis",
      "inuit",
      "indigenous scholarship",
      "native student award",
      "anishinaabe",
    ],
    summary:
      "Algoma University offers dedicated scholarship support for Indigenous students, including First Nations, Métis, and Inuit students. These awards recognize academic achievement and reflect Algoma's commitment to Indigenous education.",
    nextStep:
      "Contact the Shingwauk Kinoomaage Gamig or the Financial Aid Office. Submit proof of Indigenous identity and academic standing. Deadlines are typically in the spring.",
    sourceLabel: "Algoma University – Indigenous Student Services",
  },
  {
    id: "sch-004",
    title: "External Scholarship Search",
    category: "scholarship",
    keywords: [
      "external award",
      "outside scholarship",
      "government scholarship",
      "community award",
      "ontario scholarship",
      "federal scholarship",
    ],
    summary:
      "Students are encouraged to search for external scholarships through provincial, federal, and community organizations. Algoma's Financial Aid Office can help guide students toward external award opportunities.",
    nextStep:
      "Visit yconic.com, scholarshipscanada.com, or speak with the Financial Aid Office for guidance on external awards.",
    sourceLabel: "Algoma University – Financial Aid Office",
  },

  // ── FINANCIAL AID ─────────────────────────────────────────
  {
    id: "fin-001",
    title: "OSAP (Ontario Student Assistance Program)",
    category: "financialAid",
    keywords: [
      "osap",
      "ontario student assistance",
      "student loan",
      "government loan",
      "financial aid",
      "student grant",
      "ontario grant",
      "loan forgiveness",
    ],
    summary:
      "OSAP provides need-based grants and loans to eligible Ontario students. Algoma University participates fully in the OSAP program. Applications open in spring for the following academic year.",
    nextStep:
      "Apply at ontario.ca/osap before the spring deadline. Bring your Notice of Assessment (NOA) if requested. Contact Algoma's Financial Aid Office for help with your application.",
    sourceLabel: "Ontario Student Assistance Program (OSAP)",
  },
  {
    id: "fin-002",
    title: "Bursary Programs",
    category: "financialAid",
    keywords: [
      "bursary",
      "emergency bursary",
      "need-based",
      "financial hardship",
      "emergency fund",
      "unexpected cost",
      "financial emergency",
    ],
    summary:
      "Algoma University offers bursaries for students experiencing financial hardship. These are need-based awards and do not need to be repaid. Emergency bursaries are available for unexpected financial crises.",
    nextStep:
      "Complete a bursary application through the Financial Aid Office. Provide documentation of financial need. Applications are reviewed on a rolling basis.",
    sourceLabel: "Algoma University – Bursary Programs",
  },
  {
    id: "fin-003",
    title: "Work-Study Program",
    category: "financialAid",
    keywords: [
      "work study",
      "campus job",
      "on-campus employment",
      "student worker",
      "part time job",
      "student employment",
    ],
    summary:
      "The Work-Study Program allows eligible students to work part-time on campus to help offset educational costs. Positions are available in various departments across the university.",
    nextStep:
      "Check Algoma's student job board or contact the Financial Aid Office to find work-study eligible postings. OSAP eligibility may impact work-study access.",
    sourceLabel: "Algoma University – Work-Study Program",
  },

  // ── COURSES ───────────────────────────────────────────────
  {
    id: "crs-001",
    title: "Course Registration Process",
    category: "courses",
    keywords: [
      "register",
      "registration",
      "enroll",
      "course selection",
      "sign up",
      "add course",
      "drop course",
      "course change",
    ],
    summary:
      "Students register for courses through the Algoma University Student Portal (Self-Service). Registration periods open in advance of each semester. A registration hold may apply if fees are outstanding.",
    nextStep:
      "Log in to the Algoma Self-Service portal. Navigate to the Registration section. If a hold exists, contact the Registrar's Office to resolve it.",
    sourceLabel: "Algoma University – Registrar's Office",
  },
  {
    id: "crs-002",
    title: "Course Planning & Degree Requirements",
    category: "courses",
    keywords: [
      "degree requirements",
      "course plan",
      "program requirements",
      "graduation requirements",
      "what courses",
      "electives",
      "major courses",
      "credits needed",
    ],
    summary:
      "Degree requirements vary by program. Students should consult their Academic Calendar for a full list of required courses, credit hours, and elective options. An academic advisor can help build a multi-year plan.",
    nextStep:
      "Review your program's requirements in the Academic Calendar. Book an advising appointment to map out your remaining courses. Confirm prerequisites before registering.",
    sourceLabel: "Algoma University – Academic Calendar",
  },
  {
    id: "crs-003",
    title: "Adding or Dropping Courses",
    category: "courses",
    keywords: [
      "drop course",
      "withdraw",
      "add course",
      "course change",
      "deadline",
      "last day to drop",
      "refund period",
      "late withdrawal",
    ],
    summary:
      "Students may add courses within the first week of classes and drop courses within the published deadline to avoid academic or financial penalty. Late withdrawals after the deadline may result in a WDN grade on transcript.",
    nextStep:
      "Check the Academic Calendar for add/drop deadlines. Use the Self-Service portal to make changes or contact the Registrar for assistance.",
    sourceLabel: "Algoma University – Registrar's Office",
  },

  // ── PREREQUISITES ──────────────────────────────────────────
  {
    id: "pre-001",
    title: "Course Prerequisites",
    category: "prerequisites",
    keywords: [
      "prerequisite",
      "prereq",
      "required course",
      "before taking",
      "course requirement",
      "antirequisite",
      "corequisite",
    ],
    summary:
      "Many upper-year courses have prerequisites that must be completed first. Prerequisites are listed in the course description in the Academic Calendar. Students who do not meet prerequisites may be removed from the course.",
    nextStep:
      "Check the Academic Calendar for each course's prerequisites. If you believe you meet equivalent requirements, speak with the instructor or department chair about a prerequisite waiver.",
    sourceLabel: "Algoma University – Academic Calendar",
  },
  {
    id: "pre-002",
    title: "Prerequisite Waivers",
    category: "prerequisites",
    keywords: [
      "waiver",
      "prerequisite waiver",
      "override prereq",
      "bypass prerequisite",
      "instructor permission",
    ],
    summary:
      "In some cases, instructors or department chairs may grant a prerequisite waiver if a student can demonstrate equivalent knowledge or experience. This is decided on a case-by-case basis.",
    nextStep:
      "Contact the course instructor or department office directly. Prepare to demonstrate equivalent knowledge or experience. The Registrar's Office may need to record the waiver.",
    sourceLabel: "Algoma University – Registrar's Office",
  },

  // ── REGISTRAR ──────────────────────────────────────────────
  {
    id: "reg-001",
    title: "Official Transcript Request",
    category: "registrar",
    keywords: [
      "transcript",
      "official transcript",
      "request transcript",
      "send transcript",
      "transcript fee",
      "academic record",
    ],
    summary:
      "Official transcripts can be requested through the Algoma University Registrar's Office. There is a fee per copy. Transcripts can be sent electronically or by mail. Processing typically takes 3–5 business days.",
    nextStep:
      "Log into the Self-Service portal or fill out the Transcript Request form on the Registrar's website. Pay the required fee. Specify the destination (electronic, mail, or pickup).",
    sourceLabel: "Algoma University – Registrar's Office",
  },
  {
    id: "reg-002",
    title: "Enrolment Confirmation Letter",
    category: "registrar",
    keywords: [
      "enrolment confirmation",
      "enrollment confirmation",
      "proof of enrollment",
      "student status letter",
      "verification letter",
      "confirmation of enrollment",
    ],
    summary:
      "An Enrolment Confirmation Letter confirms your status as a registered student. It is commonly required for scholarships, OSAP, health benefits, or part-time employment.",
    nextStep:
      "Request through the Self-Service portal under 'Enrolment Confirmation'. You can print it directly or request an official signed copy from the Registrar.",
    sourceLabel: "Algoma University – Registrar's Office",
  },
  {
    id: "reg-003",
    title: "Academic Timetable & Important Dates",
    category: "registrar",
    keywords: [
      "important dates",
      "academic calendar",
      "semester dates",
      "exam schedule",
      "reading week",
      "holidays",
      "last day of class",
    ],
    summary:
      "Algoma University's Academic Calendar contains all important dates including semester start/end, add/drop deadlines, reading week, exam periods, and convocation.",
    nextStep:
      "Bookmark the Academic Calendar on the Algoma website. Add key dates to your personal calendar at the start of each semester.",
    sourceLabel: "Algoma University – Academic Calendar",
  },

  // ── ADVISING ──────────────────────────────────────────────
  {
    id: "adv-001",
    title: "Academic Advising Services",
    category: "advising",
    keywords: [
      "advisor",
      "advising",
      "academic advisor",
      "book appointment",
      "counsellor",
      "academic support",
      "study plan",
      "degree plan",
    ],
    summary:
      "Academic advisors at Algoma University help students plan their academic journey, choose courses, understand degree requirements, and navigate challenges. Advising is available to all registered students.",
    nextStep:
      "Book an appointment through the Advising Centre on Algoma's website or visit in person. First-year students are strongly encouraged to meet an advisor early in their first semester.",
    sourceLabel: "Algoma University – Academic Advising Centre",
  },
  {
    id: "adv-002",
    title: "Student Accessibility Services",
    category: "advising",
    keywords: [
      "accessibility",
      "disability",
      "accommodation",
      "learning support",
      "mental health",
      "academic accommodation",
      "accessibility services",
    ],
    summary:
      "Student Accessibility Services provides accommodations and supports for students with documented disabilities or mental health needs. Accommodations may include extended exam time, note-taking support, and more.",
    nextStep:
      "Register with Student Accessibility Services at the start of the semester. Provide documentation from a qualified professional. Accommodations are arranged in advance.",
    sourceLabel: "Algoma University – Student Accessibility Services",
  },

  // ── DOCUMENTS ─────────────────────────────────────────────
  {
    id: "doc-001",
    title: "Document Upload and Student Portal",
    category: "documents",
    keywords: [
      "upload document",
      "student portal",
      "self-service",
      "submit document",
      "online portal",
      "documents required",
    ],
    summary:
      "Students can submit many required documents directly through the Algoma Self-Service portal. This includes admission documents, financial aid paperwork, and scholarship applications.",
    nextStep:
      "Log into the Self-Service portal at algomau.ca. Navigate to the relevant section and upload your document in the accepted format (PDF preferred).",
    sourceLabel: "Algoma University – Student Self-Service Portal",
  },
];
