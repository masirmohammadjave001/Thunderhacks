'use client';

import { AuthProvider } from '@/lib/auth/authContext';
import Navigation from '@/components/navigation';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    // Admin routes get their own layout (app/admin/layout.tsx) — no student nav/footer
    return <AuthProvider>{children}</AuthProvider>;
  }

  return (
    <AuthProvider>
      <Navigation />
      <main className="min-h-screen">
        {children}
      </main>
      <footer className="bg-gray-900 text-white py-4">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            CampusIQ &copy; 2024 &mdash;{' '}
            <Link href="/" className="text-blue-400 hover:text-blue-300 underline">Product Home</Link>
          </p>
        </div>
      </footer>
    </AuthProvider>
  );
}
