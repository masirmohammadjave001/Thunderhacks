'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export default function LoginPage() {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const message = searchParams.get('message');
    if (message) {
      setSuccess(message);
      setTimeout(() => setSuccess(null), 5000);
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!studentId.trim()) {
      setError('❌ Please enter your student ID');
      return;
    }
    if (!password) {
      setError('❌ Please enter your password');
      return;
    }

    setLoading(true);

    try {
      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase is not configured');
      }

      const supabase = createClient(supabaseUrl, supabaseKey);

      // Look up user by student ID only first
      const { data: user, error: dbError } = await supabase
        .from('users')
        .select('*')
        .eq('student_id', studentId)
        .single();

      if (dbError || !user) {
        const detail = dbError ? dbError.message : 'no row returned';
        throw new Error(`Student ID not found (${detail})`);
      }

      // Check password against either 'password' or 'password_hash' column
      const plainMatch = user.password === password;
      const hashMatch = user.password_hash === Buffer.from(password).toString('base64');
      if (!plainMatch && !hashMatch) {
        throw new Error('Incorrect password');
      }

      // Store user info
      localStorage.setItem('userId', user.id);
      localStorage.setItem('studentId', user.student_id);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center px-4 overflow-hidden">
      {/* Dot grid background */}
      <div className="absolute inset-0 dot-grid opacity-25 dark:opacity-15" />
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50/60 dark:from-blue-950/30 to-transparent" />

      <div className="relative w-full max-w-md">
        {/* Feature blurb */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
            <span className="text-white text-2xl font-bold tracking-tight">IQ</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CampusIQ</h1>
          <p className="text-gray-400 dark:text-gray-500 mt-1 text-xs font-semibold uppercase tracking-widest">Algoma University Student Portal</p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-sm">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">📄 Upload Docs</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Syllabi, schedules, aid letters</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-sm">
              <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">🤖 AI Extraction</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Auto-detect deadlines & events</p>
            </div>
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-sm">
              <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">📊 Dashboard</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Risk scores & reminders</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-none p-8">
          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800 flex gap-3">
              <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0" size={20} />
              <div className="text-sm text-green-800 dark:text-green-300">{success}</div>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 flex gap-3">
              <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0" size={20} />
              <div className="text-sm text-red-800 dark:text-red-300">{error}</div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Student ID
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g., 249661300"
                className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                required
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                required
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              {loading && <Loader size={18} className="animate-spin" />}
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-300 dark:text-gray-700 text-xs mt-6">&nbsp;</p>
      </div>
    </div>
  );
}
