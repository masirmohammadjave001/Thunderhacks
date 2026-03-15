'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { DollarSign, AlertCircle, Calendar, CheckCircle2, Circle, Loader, TrendingDown, Award, CreditCard, Clock } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { getUserApprovedEvents } from '@/lib/db/approvedEvents';
import { daysUntil, formatDateShort } from '@/lib/dateUtils';
import { calculateRiskProfile } from '@/lib/riskCalculator';
import { ApprovedEvent } from '@/types';

function CountdownBadge({ date }: { date: string }) {
  const days = daysUntil(date);
  if (days < 0) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400">Overdue</span>;
  if (days === 0) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-500 text-white">Today!</span>;
  if (days === 1) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400">Tomorrow</span>;
  if (days <= 7) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400">In {days} days</span>;
  if (days <= 30) return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400">In {days} days</span>;
  return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">In {days} days</span>;
}

function typeIcon(type: string) {
  if (type === 'tuition') return <CreditCard size={16} className="text-red-500 dark:text-red-400" />;
  if (type === 'scholarship') return <Award size={16} className="text-purple-500 dark:text-purple-400" />;
  return <DollarSign size={16} className="text-emerald-500 dark:text-emerald-400" />;
}

function typeLabel(type: string) {
  if (type === 'tuition') return { label: 'Tuition', color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20' };
  if (type === 'scholarship') return { label: 'Scholarship', color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20' };
  return { label: 'Financial', color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' };
}

const TIPS = [
  'Set calendar reminders 2 weeks before any tuition deadline — late fees add up fast.',
  'Scholarship applications often require essays. Start them at least 3 weeks early.',
  'Contact the financial aid office before a deadline passes, not after.',
  'Keep copies of all submitted financial aid forms and confirmation numbers.',
  'OSAP deadlines are firm — missing them can delay your funding by months.',
];

export default function FinancialPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [allEvents, setAllEvents] = useState<ApprovedEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const id = localStorage.getItem('userId');
    setUserId(id);
    const saved = localStorage.getItem('campusiq_done_ids');
    if (saved) {
      try { setDoneIds(new Set(JSON.parse(saved))); } catch {}
    }
  }, []);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    async function load() {
      try {
        const events = await getUserApprovedEvents(userId!);
        setAllEvents(events);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userId]);

  function toggleDone(id: string) {
    setDoneIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      localStorage.setItem('campusiq_done_ids', JSON.stringify([...next]));
      return next;
    });
  }

  const financialEvents = allEvents
    .filter(e => ['financial', 'tuition', 'scholarship'].includes(e.type))
    .sort((a, b) => a.date.localeCompare(b.date));

  const riskProfile = calculateRiskProfile(allEvents);

  const urgent = financialEvents.filter(e => { const d = daysUntil(e.date); return d >= 0 && d <= 7; });
  const overdue = financialEvents.filter(e => daysUntil(e.date) < 0);
  const upcoming = financialEvents.filter(e => daysUntil(e.date) >= 0);
  const scholarships = financialEvents.filter(e => e.type === 'scholarship');
  const tuitions = financialEvents.filter(e => e.type === 'tuition');

  const riskColor =
    riskProfile.financialRisk === 'high' ? 'from-red-500 to-orange-500' :
    riskProfile.financialRisk === 'medium' ? 'from-yellow-500 to-amber-500' :
    'from-emerald-500 to-teal-500';

  const tipIdx = Math.floor(new Date().getDate() % TIPS.length);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex justify-center">
        <Loader className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl p-6 flex gap-4">
          <AlertCircle className="text-red-600 flex-shrink-0" size={22} />
          <p className="text-red-800 dark:text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center">
              <DollarSign size={20} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Financial</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 ml-12">Tuition payments, scholarships, and financial aid deadlines.</p>
        </div>

        {/* Risk Banner */}
        <div className={`bg-gradient-to-r ${riskColor} rounded-xl p-5 mb-8 text-white flex items-center justify-between`}>
          <div>
            <p className="text-white/80 text-xs font-semibold uppercase tracking-wider mb-1">Financial Risk Score</p>
            <p className="text-2xl font-bold">{riskProfile.financialRisk.charAt(0).toUpperCase() + riskProfile.financialRisk.slice(1)}</p>
          </div>
          <TrendingDown size={40} className="text-white/30" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{financialEvents.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Total Deadlines</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${urgent.length > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>{urgent.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Due This Week</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{scholarships.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Scholarships</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${overdue.length > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>{overdue.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Overdue</p>
          </div>
        </div>

        {/* Tip of the day */}
        <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 mb-8 flex gap-3">
          <Clock size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">Financial Tip</p>
            <p className="text-sm text-emerald-800 dark:text-emerald-300">{TIPS[tipIdx]}</p>
          </div>
        </div>

        {/* Events List */}
        <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl shadow-sm dark:shadow-none p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">All Financial Deadlines</h2>

          {financialEvents.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign size={40} className="text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">No financial deadlines yet.</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">Upload a financial aid letter, tuition notice, or scholarship application and CampusIQ will extract the deadlines automatically.</p>
              <Link href="/dashboard/upload" className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors">
                Upload Document
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Overdue section */}
              {overdue.length > 0 && (
                <div className="mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 mb-2">Overdue</p>
                  {overdue.map(event => <EventRow key={event.id} event={event} done={doneIds.has(event.id)} onToggle={toggleDone} />)}
                </div>
              )}
              {/* Upcoming */}
              {upcoming.length > 0 && (
                <div>
                  {overdue.length > 0 && <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2 mt-4">Upcoming</p>}
                  {upcoming.map(event => <EventRow key={event.id} event={event} done={doneIds.has(event.id)} onToggle={toggleDone} />)}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </ProtectedRoute>
  );
}

function EventRow({ event, done, onToggle }: { event: ApprovedEvent; done: boolean; onToggle: (id: string) => void }) {
  const { label, color } = typeLabel(event.type);
  return (
    <div className={`p-4 border rounded-xl transition-colors ${done ? 'opacity-50 border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/20' : 'border-gray-200 dark:border-gray-600 hover:border-emerald-300 dark:hover:border-emerald-700 dark:bg-gray-700/20'}`}>
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-3 flex-1">
          <button onClick={() => onToggle(event.id)} className="mt-0.5 flex-shrink-0 text-gray-300 dark:text-gray-600 hover:text-green-500 transition-colors">
            {done ? <CheckCircle2 size={19} className="text-green-500" /> : <Circle size={19} />}
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              {typeIcon(event.type)}
              <h3 className={`font-semibold ${done ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{event.title}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${color}`}>{label}</span>
            </div>
            {event.description && <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{event.description}</p>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 ml-4 flex-shrink-0">
          <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
            <Calendar size={13} />
            {formatDateShort(event.date)}
          </div>
          <CountdownBadge date={event.date} />
        </div>
      </div>
    </div>
  );
}
