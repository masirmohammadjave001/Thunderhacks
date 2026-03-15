import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get('userId');
  if (!userId) return NextResponse.json({ connected: false });

  const { data } = await supabase
    .from('google_tokens')
    .select('access_token, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  return NextResponse.json({
    connected: !!data?.access_token,
    lastSynced: data?.updated_at ?? null,
  });
}
