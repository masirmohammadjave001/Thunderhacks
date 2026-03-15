// ============================================================
// data/sampleTranscript.ts
// Mock student transcript data for prototype personalization.
// This is NOT real student data. Used for demo purposes only.
// ============================================================

import { StudentTranscript } from "../types/chatbot";

export const sampleTranscript: StudentTranscript = {
  studentId: "AU-2024-0042",
  studentName: "Alex Rivera",
  program: "Bachelor of Computer Science",
  year: 2,
  gpa: 3.6,
  totalCreditsCompleted: 30,
  enrollmentStatus: "full-time",
  financialNeedFlag: true,
  courses: [
    {
      code: "COSC 1701",
      title: "Introduction to Computer Science",
      credits: 3,
      grade: "A",
      term: "Fall 2023",
      status: "completed",
    },
    {
      code: "COSC 1702",
      title: "Programming Fundamentals",
      credits: 3,
      grade: "A-",
      term: "Fall 2023",
      status: "completed",
    },
    {
      code: "MATH 1051",
      title: "Calculus I",
      credits: 3,
      grade: "B+",
      term: "Fall 2023",
      status: "completed",
    },
    {
      code: "ENGL 1000",
      title: "Academic Writing",
      credits: 3,
      grade: "A-",
      term: "Fall 2023",
      status: "completed",
    },
    {
      code: "COSC 1703",
      title: "Data Structures",
      credits: 3,
      grade: "B+",
      term: "Winter 2024",
      status: "completed",
    },
    {
      code: "COSC 2711",
      title: "Object-Oriented Programming",
      credits: 3,
      grade: "A",
      term: "Winter 2024",
      status: "completed",
    },
    {
      code: "MATH 1052",
      title: "Calculus II",
      credits: 3,
      grade: "B",
      term: "Winter 2024",
      status: "completed",
    },
    {
      code: "STAT 2801",
      title: "Probability and Statistics",
      credits: 3,
      grade: "B+",
      term: "Winter 2024",
      status: "completed",
    },
    {
      code: "COSC 2712",
      title: "Algorithms and Complexity",
      credits: 3,
      grade: "In Progress",
      term: "Fall 2024",
      status: "in-progress",
    },
    {
      code: "COSC 2713",
      title: "Computer Organization",
      credits: 3,
      grade: "In Progress",
      term: "Fall 2024",
      status: "in-progress",
    },
  ],
};
