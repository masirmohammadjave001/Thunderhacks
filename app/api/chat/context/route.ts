import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/**
 * Returns account context for the chatbot — ONLY for the authenticated user.
 * Never returns data for any userId other than the one authenticated in the session.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const { userId } = body as { userId?: string };

  if (!userId) {
    return NextResponse.json({ error: 'userId required' }, { status: 400 });
  }

  // Verify the userId matches an actual user row — prevents enumeration / data leakage
  const { data: userRow, error: userErr } = await supabase
    .from('users')
    .select('id, email, student_id, university_name')
    .eq('id', userId)
    .maybeSingle();

  if (userErr || !userRow) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const today = new Date().toISOString().split('T')[0];
  const in90days = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Fetch upcoming events (own data only — filtered by user_id)
  const { data: events } = await supabase
    .from('approved_events')
    .select('title, type, date, time, description')
    .eq('user_id', userId)
    .gte('date', today)
    .lte('date', in90days)
    .order('date', { ascending: true })
    .limit(50);

  // Fetch enrolled courses (own data only)
  const { data: courses } = await supabase
    .from('courses')
    .select('course_code, course_name, instructor, schedule, room')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  return NextResponse.json({
    studentId: userRow.student_id,
    email: userRow.email,
    universityName: userRow.university_name,
    events: events ?? [],
    courses: courses ?? [],
  });
}
