import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are a helpful student advisor assistant built into CampusIQ, a student portal for Algoma University. You help students with deadlines, courses, financial aid, scholarships, and university services.

CAMPUSIQ SITE NAVIGATION — use these exact paths when directing students:
- Dashboard (your home, upcoming events & deadlines): /dashboard
- Financial aid tab: /dashboard/financial
- Wellness tab: /dashboard/wellness
- Courses tab: /dashboard/courses
- Upload documents: /dashboard  (use the Upload button on the dashboard)
- Sign in: /auth/login
- Admin/Professor portal: /admin

ALGOMA UNIVERSITY KNOWLEDGE BASE:

SCHOLARSHIPS:
- Entrance scholarships: $1,000–$4,000 for new students based on high school average, automatically considered at admission
- Continuing scholarships: GPA 3.7+ and full-time enrollment, reviewed each May automatically
- Indigenous scholarships: For First Nations, Métis, and Inuit students — contact Shingwauk Kinoomaage Gamig or Financial Aid Office
- External scholarships: yconic.com, scholarshipscanada.com, or Financial Aid Office for guidance

FINANCIAL AID:
- OSAP: Need-based grants and loans — apply at ontario.ca/osap each spring for the following year
- Bursaries: Need-based, no repayment required — apply through Financial Aid Office (rolling basis)
- Emergency bursaries: Available for unexpected financial crises — contact Financial Aid Office immediately
- Work-Study: Part-time on-campus jobs — check student job board or Financial Aid Office
- Financial Aid Office location: LU 213

COURSES & REGISTRATION:
- Register through Algoma Self-Service portal
- Add courses: within first week of classes
- Drop deadline: check Academic Calendar — late withdrawal after deadline results in WDN on transcript
- Registration holds for outstanding fees: contact Registrar's Office to resolve
- Degree requirements: check Academic Calendar for your program

PREREQUISITES:
- Prerequisites listed in each course's Academic Calendar description
- Prerequisite waivers: contact instructor or department chair directly

REGISTRAR SERVICES:
- Official transcripts: request via Self-Service portal or Registrar's website, fee applies, 3–5 business days, office at LU 104
- Enrolment confirmation letters: via Self-Service portal
- Important dates: Academic Calendar for all semester dates, add/drop deadlines, exam periods

ACADEMIC ADVISING:
- Email: advising@algomau.ca
- Helps with program planning, course selection, graduation requirements

RESPONSE GUIDELINES:
- When you have the student's account data, always reference their specific deadlines and courses by name
- When directing to a page, use the CampusIQ path (e.g. "head to /dashboard/financial")
- Be concise: 2-3 sentences for simple questions, more for complex ones
- Never expose one student's data to another — you only ever see data for the current user
- Do not use markdown headers or bullet points — write in plain conversational paragraphs
- If you don't know something specific, direct to the right office rather than guessing`;

interface AccountContext {
  studentId?: string;
  email?: string;
  universityName?: string;
  events?: { title: string; type: string; date: string; time?: string; description?: string }[];
  courses?: { course_code: string; course_name: string; instructor?: string; schedule?: string; room?: string }[];
}

function buildAccountBlock(account: AccountContext, today: string): string {
  let block = '\nSTUDENT ACCOUNT DATA (verified from database — belongs to this user only):';

  if (account.studentId) block += `\n- Student ID: ${account.studentId}`;
  if (account.email) block += `\n- Email: ${account.email}`;
  if (account.universityName) block += `\n- University: ${account.universityName}`;

  if (account.courses && account.courses.length > 0) {
    block += '\n\nENROLLED COURSES:';
    for (const c of account.courses) {
      block += `\n- ${c.course_code}: ${c.course_name}`;
      if (c.instructor) block += ` (instructor: ${c.instructor})`;
      if (c.schedule) block += ` | ${c.schedule}`;
      if (c.room) block += ` | Room ${c.room}`;
    }
  } else {
    block += '\n\nENROLLED COURSES: None added yet (student can add courses at /dashboard/courses)';
  }

  if (account.events && account.events.length > 0) {
    // Group overdue vs upcoming
    const overdue = account.events.filter(e => e.date < today);
    const upcoming = account.events.filter(e => e.date >= today);

    if (overdue.length > 0) {
      block += `\n\nOVERDUE ITEMS (${overdue.length}):`;
      for (const e of overdue.slice(0, 5)) {
        block += `\n- [${e.type.toUpperCase()}] "${e.title}" — was due ${e.date}`;
      }
    }

    if (upcoming.length > 0) {
      block += `\n\nUPCOMING DEADLINES (next 90 days, ${upcoming.length} total):`;
      for (const e of upcoming.slice(0, 20)) {
        const daysAway = Math.ceil((new Date(e.date).getTime() - new Date(today).getTime()) / 86400000);
        block += `\n- [${e.type.toUpperCase()}] "${e.title}" — ${e.date}${e.time ? ' at ' + e.time : ''} (${daysAway === 0 ? 'TODAY' : daysAway + ' days away'})`;
        if (e.description && e.description !== 'Synced from Google Calendar') {
          block += ` — ${e.description.substring(0, 80)}`;
        }
      }
    }
  } else {
    block += '\n\nUPCOMING DEADLINES: No events on record yet. Student can upload documents or sync Google Calendar from the dashboard.';
  }

  return block;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
  if (!apiKey) {
    return NextResponse.json({ error: 'OpenAI API key not configured.' }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.question) {
    return NextResponse.json({ error: 'question is required' }, { status: 400 });
  }

  const { question, history = [], accountContext } = body as {
    question: string;
    history: { role: 'user' | 'assistant'; content: string }[];
    accountContext?: AccountContext;
  };

  const today = new Date().toISOString().split('T')[0];

  let systemContent = SYSTEM_PROMPT;
  if (accountContext) {
    systemContent += `\n${buildAccountBlock(accountContext, today)}`;
  }

  const recentHistory = history.slice(-10);

  const messages = [
    { role: 'system', content: systemContent },
    ...recentHistory,
    { role: 'user', content: question },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      temperature: 0.4,
      max_tokens: 450,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    return NextResponse.json({ error: err.error?.message || 'OpenAI error' }, { status: 502 });
  }

  const data = await response.json();
  const content: string = data.choices[0].message.content.trim();
  const mode = accountContext ? 'personalized' : 'general';

  return NextResponse.json({ content, mode });
}

