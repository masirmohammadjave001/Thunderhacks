'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, LogOut, Sun, Moon } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('campusiq_theme');
    setDarkMode(saved === 'dark');
  }, []);

  function toggleDark() {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('campusiq_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('campusiq_theme', 'light');
    }
  }

  function handleSignOut() {
    sessionStorage.removeItem('campusiq_prof');
    router.push('/admin');
    // Force a full reload so the login gate re-renders
    setTimeout(() => window.location.reload(), 50);
  }

  const isLoggedIn =
    typeof window !== 'undefined' && sessionStorage.getItem('campusiq_prof') === '1';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Professor navbar */}
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-700 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow">
              <ShieldAlert size={16} className="text-white" />
            </div>
            <div className="leading-tight">
              <span className="text-white font-bold text-sm tracking-tight">CampusIQ</span>
              <span className="text-slate-400 text-xs ml-2">Professor Portal</span>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleDark}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {isLoggedIn && (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white rounded-lg border border-slate-600 transition-colors"
              >
                <LogOut size={13} />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-slate-900 border-t border-slate-700 py-3">
        <p className="text-center text-slate-500 text-xs">
          CampusIQ Professor Portal &mdash; Confidential &mdash; Authorized Use Only
        </p>
      </footer>
    </div>
  );
}
