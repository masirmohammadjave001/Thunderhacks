'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Menu, X, LogOut, UserCircle, Sun, Moon } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Don't show a stale logged-in state on auth pages
    if (pathname?.startsWith('/auth')) {
      setStudentId(null);
    } else {
      setStudentId(localStorage.getItem('studentId'));
    }
  }, [pathname]);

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

  const handleSignOut = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('studentId');
    setStudentId(null);
    router.push('/auth/login');
  };

  return (
    <nav className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200/70 dark:border-gray-700/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-bold tracking-tight">IQ</span>
            </div>
            <span className="font-bold text-gray-900 dark:text-white hidden sm:block">CampusIQ</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {studentId && (
              <>
                <Link href="/dashboard" className="text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                  Dashboard
                </Link>
                <Link href="/admin" className="text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                  Admin
                </Link>
                <Link href="/dashboard/financial" className="text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                  Financial
                </Link>
                <Link href="/dashboard/wellness" className="text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                  Wellness
                </Link>
                <Link href="/dashboard/courses" className="text-sm text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                  Courses
                </Link>
              </>
            )}

            {/* Dark mode toggle */}
            <button
              onClick={toggleDark}
              className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {studentId ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700/50 rounded-lg">
                  <UserCircle size={15} className="text-green-600 dark:text-green-400" />
                  <span className="text-xs font-mono font-semibold text-green-800 dark:text-green-300">{studentId}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/50 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            ) : (
              <Link href="/auth/login" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile: dark toggle + hamburger */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={toggleDark}
              className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="p-2 text-gray-700 dark:text-gray-300"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 border-t border-gray-200 dark:border-gray-700">
            {studentId && (
              <>
                <Link href="/dashboard" className="block py-2.5 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                  Dashboard
                </Link>
                <Link href="/admin" className="block py-2.5 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                  Admin
                </Link>
                <Link href="/dashboard/financial" className="block py-2.5 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                  Financial
                </Link>
                <Link href="/dashboard/wellness" className="block py-2.5 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                  Wellness
                </Link>                <Link href="/dashboard/courses" className="block py-2.5 text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                  Courses
                </Link>              </>
            )}
            {studentId ? (
              <div className="py-4 border-t border-gray-200 dark:border-gray-700 mt-2">
                <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700/50 rounded-lg">
                  <UserCircle size={16} className="text-green-600 dark:text-green-400" />
                  <span className="text-sm font-mono font-semibold text-green-800 dark:text-green-300">ID: {studentId}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-0 py-2 text-red-700 dark:text-red-400 flex items-center gap-2"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="py-4 border-t border-gray-200 dark:border-gray-700 mt-2">
                <Link href="/auth/login" className="block py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-center font-medium">
                  Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

