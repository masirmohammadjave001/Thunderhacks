/**
 * Supabase client configuration
 * Initializes connection to Supabase database and authentication
 * 
 * SAFETY: If environment variables are missing, client initialization will fail
 * and the application will show appropriate error states.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // This will be caught and handled by components with appropriate error states
  console.warn('⚠️ Supabase environment variables are not configured.');
}

// Create client that will be used across the app
// Components must handle the case where this is unavailable
export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
);

/**
 * Verify Supabase connectivity
 * Returns true if configured and accessible, false otherwise
 */
export async function verifySupabaseConnection(): Promise<boolean> {
  if (!supabaseUrl || !supabaseAnonKey) {
    return false;
  }

  try {
    // Attempt a simple query to verify connection
    const { error } = await supabase
      .from('users')
      .select('count');

    return !error;
  } catch {
    return false;
  }
}

/**
 * Get Supabase configuration status
 * Used by components to determine what error to show
 */
export function getSupabaseStatus() {
  return {
    isConfigured: !!(supabaseUrl && supabaseAnonKey),
    url: supabaseUrl,
    hasKey: !!supabaseAnonKey,
  };
}
