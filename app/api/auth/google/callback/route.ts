import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const oauthError = searchParams.get('error');

  const origin = request.nextUrl.origin;
  const coursesUrl = `${origin}/dashboard/courses`;

  if (oauthError) {
    return NextResponse.redirect(`${coursesUrl}?error=google_denied`);
  }

  if (!code || !state) {
    return NextResponse.redirect(`${coursesUrl}?error=invalid_callback`);
  }

  let userId: string;
  try {
    const decoded = JSON.parse(Buffer.from(state, 'base64url').toString());
    userId = decoded.userId;
    if (!userId) throw new Error('no userId');
  } catch {
    return NextResponse.redirect(`${coursesUrl}?error=invalid_state`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${coursesUrl}?error=not_configured`);
  }

  const redirectUri = `${origin}/api/auth/google/callback`;

  // Exchange authorization code for tokens
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  const tokens = await tokenRes.json();

  if (tokens.error) {
    console.error('Google token exchange error:', tokens.error);
    return NextResponse.redirect(`${coursesUrl}?error=token_exchange`);
  }

  const { error: dbError } = await supabase.from('google_tokens').upsert(
    {
      user_id: userId,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || null,
      expiry_date: tokens.expires_in
        ? Date.now() + tokens.expires_in * 1000
        : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (dbError) {
    console.error('Failed to store Google tokens:', dbError.message);
    return NextResponse.redirect(`${coursesUrl}?error=db_error`);
  }

  return NextResponse.redirect(`${coursesUrl}?connected=true`);
}
