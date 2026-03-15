import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const COURSE_COLORS = [
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
  '#EF4444', '#F97316', '#F59E0B', '#10B981', '#14B8A6', '#06B6D4',
];

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const { userId } = body as { userId?: string };

  if (!userId) {
    return NextResponse.json({ error: 'userId required' }, { status: 400 });
  }

  const openAiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  if (!openAiKey) {
    return NextResponse.json({ error: 'OpenAI key not configured' }, { status: 503 });
  }

  // Grab all approved events for this user
  const { data: events, error: evErr } = await supabase
    .from('approved_events')
    .select('title, type, date, description, source_document')
    .eq('user_id', userId)
    .order('date', { ascending: true });

  if (evErr) return NextResponse.json({ error: evErr.message }, { status: 500 });
  if (!events || events.length === 0) {
    return NextResponse.json({ courses: [] });
  }

  // Summarise events into a compact list for the prompt (max 300 entries)
  const lines = events.slice(0, 300).map(
    (e: { date: string; type: string; title: string }) => `[${e.date}] (${e.type}) ${e.title}`
  ).join('\n');

  const prompt = `You are an assistant that identifies university courses from a student's calendar events.

Below is a list of calendar events (date, type, title). Extract ALL distinct enrolled courses you can infer.
For each course return:
- courseCode: official code if visible (e.g. "COMP 4420"), or best guess like "UNKNOWN 101" if unclear
- courseName: full descriptive name
- instructor: if mentioned, else null
- schedule: recurring time pattern if apparent (e.g. "MWF 10:00"), else null
- room: location if mentioned, else null

Return ONLY valid JSON — an array of course objects. No markdown, no explanation.
If you cannot identify any courses, return [].

Events:
${lines}`;

  const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openAiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!aiRes.ok) {
    const err = await aiRes.json().catch(() => ({}));
    return NextResponse.json({ error: 'OpenAI error', details: err }, { status: 502 });
  }

  const aiData = await aiRes.json();
  const raw = aiData.choices?.[0]?.message?.content ?? '[]';

  let suggested: {
    courseCode: string;
    courseName: string;
    instructor?: string | null;
    schedule?: string | null;
    room?: string | null;
  }[];

  try {
    // Strip possible markdown code fences
    const cleaned = raw.replace(/^```[a-z]*\n?/i, '').replace(/```$/m, '').trim();
    suggested = JSON.parse(cleaned);
    if (!Array.isArray(suggested)) suggested = [];
  } catch {
    return NextResponse.json({ error: 'AI returned unparseable JSON', raw }, { status: 500 });
  }

  // Fetch existing course codes to avoid duplicates
  const { data: existing } = await supabase
    .from('courses')
    .select('course_code')
    .eq('user_id', userId);
  const existingCodes = new Set((existing ?? []).map((c: { course_code: string }) => c.course_code.toUpperCase()));

  const toCreate = suggested.filter(
    (c) => !existingCodes.has((c.courseCode ?? '').toUpperCase())
  );

  if (toCreate.length === 0) {
    return NextResponse.json({ courses: [], message: 'All detected courses already exist.' });
  }

  const inserts = toCreate.map((c, i) => ({
    user_id: userId,
    course_code: c.courseCode ?? 'UNKNOWN',
    course_name: c.courseName ?? 'Unknown Course',
    instructor: c.instructor ?? null,
    schedule: c.schedule ?? null,
    room: c.room ?? null,
    color: COURSE_COLORS[i % COURSE_COLORS.length],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  const { data: created, error: insertErr } = await supabase
    .from('courses')
    .insert(inserts)
    .select();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  return NextResponse.json({ courses: created });
}
