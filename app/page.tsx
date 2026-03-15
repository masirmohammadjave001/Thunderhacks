'use client';

import Link from 'next/link';
import { ArrowRight, Upload, Brain, BarChart3, CheckCircle } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Dot grid background */}
        <div className="absolute inset-0 dot-grid opacity-30 dark:opacity-20" />
        {/* Gradient fade at bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white dark:to-gray-950" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-16">
            {/* Eyebrow label */}
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-widest uppercase text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-full mb-6">
              Algoma University · Student Portal
            </span>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Your AI-Powered
              <span className="block bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
                Intelligence Platform
              </span>
            </h1>
            <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10">
              CampusIQ analyzes your syllabi, schedules, financial aid letters, and scholarship applications —
              extracting every deadline automatically so you never miss what matters.
            </p>
            <Link
              href="/auth/login"
              className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all"
            >
              Log In <ArrowRight className="ml-2" size={22} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <p className="text-center text-xs font-semibold tracking-widest uppercase text-gray-400 dark:text-gray-500 mb-12">What CampusIQ does for you</p>
        <div className="grid md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="group border-l-4 border-blue-500 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-r-xl p-8 hover:border-l-blue-600 hover:shadow-md transition-all">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex items-center justify-center mb-5">
              <Upload className="text-blue-600 dark:text-blue-400" size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Upload Any Document</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
              PDFs, syllabi, work schedules, financial aid letters — or paste text directly.
            </p>
            <ul className="space-y-2">
              {['PDF documents', 'Text files', 'Pasted content'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Feature 2 */}
          <div className="group border-l-4 border-cyan-500 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-r-xl p-8 hover:border-l-cyan-600 hover:shadow-md transition-all">
            <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/40 rounded-lg flex items-center justify-center mb-5">
              <Brain className="text-cyan-600 dark:text-cyan-400" size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">AI-Powered Extraction</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
              Our AI identifies all deadlines, events, and opportunities with high confidence.
            </p>
            <ul className="space-y-2">
              {['Assignment deadlines', 'Exam dates & times', 'Financial deadlines'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Feature 3 */}
          <div className="group border-l-4 border-indigo-500 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-r-xl p-8 hover:border-l-indigo-600 hover:shadow-md transition-all">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg flex items-center justify-center mb-5">
              <BarChart3 className="text-indigo-600 dark:text-indigo-400" size={20} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Smart Analytics</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
              Personalized dashboards with risk scores, workload analysis, and AI insights.
            </p>
            <ul className="space-y-2">
              {['Risk scoring', 'Workload summary', 'AI recommendations'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-16">How It Works</h2>
          {/* Steps with connector line */}
          <div className="relative">
            <div className="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-blue-200 via-indigo-300 to-blue-200 dark:from-blue-900 dark:via-indigo-800 dark:to-blue-900" />
            <div className="grid md:grid-cols-4 gap-8">
              {[
                { n: 1, title: 'Upload', desc: 'Upload your academic documents, work schedules, and financial papers' },
                { n: 2, title: 'AI Analyzes', desc: 'Our AI extracts deadlines, events, and opportunities from your documents' },
                { n: 3, title: 'Review & Approve', desc: 'Review extracted items and approve the ones that matter to you' },
                { n: 4, title: 'Get Insights', desc: 'View your dashboard with risk scores and personalized recommendations' },
              ].map(({ n, title, desc }) => (
                <div key={n} className="text-center">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto font-bold text-lg mb-4 ring-4 ring-blue-100 dark:ring-blue-900/50 relative z-10">
                    {n}
                  </div>
                  <h4 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Ready to Take Control?</h2>
        <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 max-w-xl mx-auto">
          Start managing your academic career with CampusIQ today. Never miss a deadline again.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all text-lg"
        >
          Launch Dashboard <ArrowRight className="ml-2" size={22} />
        </Link>
      </section>

    </div>
  );
}

