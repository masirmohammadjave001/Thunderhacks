import { NextRequest, NextResponse } from 'next/server';
import { StudentSummary } from '@/lib/db/adminQueries';

export interface StudentAIProfile {
  studentId: string;
  overallRisk: 'low' | 'medium' | 'high';
  riskScore: number; // 0-100
  academicStanding: 'excellent' | 'good' | 'concerning' | 'critical';
  engagementLevel: 'high' | 'medium' | 'low';
  summary: string;           // 2-3 sentence plain-English profile
  strengths: string[];
  concerns: string[];
  recommendations: string[]; // specific actions prof should take
  flags: string[];           // urgent items (overdue, no uploads, etc.)
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
  if (!apiKey) {
    return NextResponse.json({ error: 'OpenAI API key not configured.' }, { status: 500 });
  }

  let student: StudentSummary;
  try {
    student = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const today = new Date().toISOString().split('T')[0];

  const prompt = `You are an academic risk analyst for a university professor. Write a detailed actionable profile for this student.

TODAY: ${today}

STUDENT DATA:
- Name: ${student.name}
- Student ID: ${student.studentId}
- Program: ${student.program}, Year ${student.year}
- GPA: ${student.gpa} / 4.0
- Attendance rate: ${student.attendanceRate}%
- Financial stress level: ${student.financialStressLevel} / 5 (5 = most stressed)
- Wellness check score: ${student.wellnessCheckScore} / 100 (higher = better)
- Part-time work: ${student.partTimeWorkHours} hrs/week
- Daily commute: ${student.commuteMinutes} minutes
- Has registered app account: ${student.hasAccount ? 'Yes' : 'No'}
- Overdue items: ${student.overdueCount}

SCORING RUBRIC — calculate riskScore (0–100) by summing these points:
GPA:           < 2.0 → +35 | 2.0–2.49 → +25 | 2.5–2.99 → +15 | 3.0–3.49 → +5 | ≥ 3.5 → +0
Attendance:    < 65% → +25 | 65–74% → +15  | 75–84% → +5   | ≥ 85% → +0
Fin. stress:   5 → +20     | 4 → +12        | 3 → +6        | 2 → +2  | 1 → +0
Wellness:      < 50 → +20  | 50–64 → +10    | 65–79 → +3    | ≥ 80 → +0
Work hrs/wk:   > 25 → +15  | 20–25 → +8     | 15–19 → +4    | < 15 → +0
Commute (min): > 60 → +5   | 30–60 → +2     | < 30 → +0
Cap total at 100.

THRESHOLDS:
- overallRisk:      score ≤ 20 → "low" | 21–55 → "medium" | > 55 → "high"
- academicStanding: GPA ≥ 3.5 → "excellent" | ≥ 3.0 → "good" | ≥ 2.5 → "concerning" | < 2.5 → "critical"
- engagementLevel:  no account → "low" | documentCount = 0 → "low" | documentCount ≥ 3 → "high" | else → "medium"

ANALYSIS:
- summary: 2-3 sentences referencing specific numbers from the data
- strengths: 2-3 positive observations specific to this student
- concerns: 2-4 specific worries naming actual numbers
- recommendations: 2-3 concrete actions the professor should take
- flags: urgent items only (GPA < 2.0, attendance < 65%, financial stress = 5, wellness < 45). Empty array if none.

Return ONLY valid JSON with NO markdown fences:
{
  "studentId": string,
  "overallRisk": "low" | "medium" | "high",
  "riskScore": integer 0-100,
  "academicStanding": "excellent" | "good" | "concerning" | "critical",
  "engagementLevel": "high" | "medium" | "low",
  "summary": string,
  "strengths": string[],
  "concerns": string[],
  "recommendations": string[],
  "flags": string[]
}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      return NextResponse.json({ error: err.error?.message || 'OpenAI error' }, { status: 502 });
    }

    const data = await response.json();
    let text = data.choices[0].message.content.trim();
    if (text.startsWith('```')) {
      text = text.replace(/^```(?:json)?\s*/, '').replace(/```\s*$/, '').trim();
    }

    const profile: StudentAIProfile = JSON.parse(text);
    // Ensure studentId is always set correctly regardless of AI output
    profile.studentId = student.studentId || student.id;
    return NextResponse.json(profile);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
