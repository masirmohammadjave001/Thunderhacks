import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

type EventType =
  | 'assignment' | 'exam' | 'class' | 'work_shift'
  | 'scholarship' | 'tuition' | 'meeting' | 'financial' | 'other';

function classifyEvent(title: string, description: string): EventType {
  const text = (title + ' ' + (description ?? '')).toLowerCase();
  if (/\bexam\b|midterm|final\b|quiz|test\b/.test(text)) return 'exam';
  if (/assignment|homework|\bhw\b|submission|submit|due|deliverable/.test(text)) return 'assignment';
  if (/\blecture\b|\blab\b|seminar|tutorial|\bclass\b|course|\blec\b|\btut\b/.test(text)) return 'class';
  if (/\bshift\b|\bwork\b|\bjob\b/.test(text)) return 'work_shift';
  if (/tuition|fee|payment|invoice/.test(text)) return 'tuition';
  if (/scholarship|bursary|award|grant/.test(text)) return 'scholarship';
  if (/meeting|office.?hours|appointment/.test(text)) return 'meeting';
  if (/bill|expense|financial/.test(text)) return 'financial';
  // recurring event with a course code pattern (e.g. "COMP 4420") → treat as class
  if (/[A-Z]{2,5}\s*\d{3,4}/.test(title)) return 'class';
  return 'other';
}

async function getValidAccessToken(userId: string): Promise<string | null> {
  const { data: row } = await supabase
    .from('google_tokens')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (!row) return null;

  const needsRefresh =
    row.refresh_token &&
    row.expiry_date &&
    row.expiry_date < Date.now() + 5 * 60 * 1000;

  if (needsRefresh) {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        refresh_token: row.refresh_token,
        grant_type: 'refresh_token',
      }),
    });
    const refreshed = await res.json();
    if (refreshed.access_token) {
      await supabase
        .from('google_tokens')
        .update({
          access_token: refreshed.access_token,
          expiry_date: Date.now() + (refreshed.expires_in ?? 3600) * 1000,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId);
      return refreshed.access_token;
    }
  }

  return row.access_token;
}

// Fetch all calendar IDs the user has access to
async function getAllCalendarIds(accessToken: string): Promise<string[]> {
  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendarList?maxResults=50',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) return ['primary'];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: { items?: any[] } = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data.items ?? []).map((c: any) => c.id as string);
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const { userId } = body as { userId?: string };

  if (!userId) {
    return NextResponse.json({ error: 'userId required' }, { status: 400 });
  }

  const accessToken = await getValidAccessToken(userId);
  if (!accessToken) {
    return NextResponse.json({ error: 'Not connected to Google Calendar' }, { status: 401 });
  }

  // Fetch from ALL calendars (next 90 days)
  const timeMin = new Date().toISOString();
  const timeMax = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

  const calendarIds = await getAllCalendarIds(accessToken);

  // Fetch events from every calendar in parallel
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allItems: any[] = [];
  await Promise.all(
    calendarIds.map(async (calId) => {
      try {
        const res = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calId)}/events` +
            `?timeMin=${encodeURIComponent(timeMin)}` +
            `&timeMax=${encodeURIComponent(timeMax)}` +
            `&singleEvents=true&orderBy=startTime&maxResults=500`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (!res.ok) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: { items?: any[] } = await res.json();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (data.items ?? []).forEach((e: any) => allItems.push({ ...e, _calendarId: calId }));
      } catch {
        // skip calendars that fail
      }
    })
  );

  // De-duplicate by event id
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seen = new Set<string>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const calItems = allItems.filter((e: any) => {
    if (!e.id || seen.has(e.id)) return false;
    seen.add(e.id);
    return true;
  });

  // Get or create stub document for FK
  let { data: gcalDoc } = await supabase
    .from('documents')
    .select('id')
    .eq('user_id', userId)
    .eq('filename', 'Google Calendar (Synced)')
    .maybeSingle();

  if (!gcalDoc) {
    const { data: newDoc, error: docErr } = await supabase
      .from('documents')
      .insert({
        user_id: userId,
        filename: 'Google Calendar (Synced)',
        file_type: 'pasted',
        content: 'Events synced from Google Calendar',
        status: 'processed',
        processed_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (docErr || !newDoc) {
      return NextResponse.json({ error: 'Could not create source document' }, { status: 500 });
    }
    gcalDoc = newDoc;
  }

  // Replace previous import
  await supabase.from('approved_events').delete().eq('document_id', gcalDoc.id);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toInsert = calItems
    .filter((e: any) => e.start?.date || e.start?.dateTime)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((e: any) => {
      const raw: string = e.start.date ?? e.start.dateTime;
      return {
        user_id: userId,
        document_id: gcalDoc!.id,
        title: e.summary ?? '(no title)',
        type: classifyEvent(e.summary ?? '', e.description ?? ''),
        date: raw.substring(0, 10),
        time: e.start.dateTime ? raw.substring(11, 16) : null,
        description: e.description ?? 'Synced from Google Calendar',
        confidence: 85,
        source_snippet: e.id ?? null,
        source_document: e._calendarId ?? 'Google Calendar',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    });

  if (toInsert.length > 0) {
    const { error: insertErr } = await supabase.from('approved_events').insert(toInsert);
    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }
  }

  await supabase
    .from('google_tokens')
    .update({ updated_at: new Date().toISOString() })
    .eq('user_id', userId);

  return NextResponse.json({ synced: toInsert.length, calendars: calendarIds.length });
}
