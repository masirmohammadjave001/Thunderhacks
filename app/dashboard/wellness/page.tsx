'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, AlertCircle, Briefcase, Loader, Zap, Moon, CheckCircle2, Circle } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { getUserApprovedEvents } from '@/lib/db/approvedEvents';
import { daysUntil, formatDateShort } from '@/lib/dateUtils';
import { calculateRiskProfile } from '@/lib/riskCalculator';
import { ApprovedEvent } from '@/types';

const WELLNESS_TIPS = [
  { icon: '😴', title: 'Protect your sleep', body: 'Even one bad night before an exam can cost you 20% performance. Set a hard cut-off at 11pm during busy weeks.' },
  { icon: '🏃', title: 'Move every day', body: 'A 20-minute walk resets cortisol levels. Schedule it like a class — put it in your calendar.' },
  { icon: '🍎', title: 'Eat before high-stakes events', body: "Don't show up to exams on an empty stomach. Glucose is your brain's fuel — have a real meal 90 min before." },
  { icon: '🧘', title: 'Box breathing for stress', body: 'Inhale 4s → hold 4s → exhale 4s → hold 4s. Repeat 4 times. Activates your parasympathetic nervous system instantly.' },
  { icon: '📴', title: 'Phone-free study blocks', body: 'Put your phone in another room during study sessions. Presence of a phone — even face-down — reduces cognitive capacity.' },
];

function getDayName(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
}

function CountdownBadge({ date }: { date: string }) {
  const days = daysUntil(date);
  if (days < 0) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400">Past</span>;
  if (days === 0) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-500 text-white">Today</span>;
  if (days === 1) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400">Tomorrow</span>;
  if (days <= 7) return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400">In {days}d</span>;
  return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">In {days}d</span>;
}

// Compute a load score for a given week window (0-7 days out from 'start')
function weekLoad(events: ApprovedEvent[], startDaysFromNow: number) {
  return events.filter(e => {
    const d = daysUntil(e.date);
    return d >= startDaysFromNow && d < startDaysFromNow + 7;
  }).length;
}

export default function WellnessPage() {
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

  const riskProfile = calculateRiskProfile(allEvents);

  const workShifts = allEvents
    .filter(e => e.type === 'work_shift')
    .sort((a, b) => a.date.localeCompare(b.date));

  const upcomingWorkShifts = workShifts.filter(e => daysUntil(e.date) >= 0);
  const pastWorkShifts = workShifts.filter(e => daysUntil(e.date) < 0);

  // Upcoming academic events for conflict view
  const academicUpcoming = allEvents
    .filter(e => ['assignment', 'exam', 'class'].includes(e.type) && daysUntil(e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8);

  // Workload meter: events in next 14 days
  const next7Load = weekLoad(allEvents, 0);
  const next14Load = weekLoad(allEvents, 7);
  const maxLoad = 10; // treat 10+ events/week as 100%
  const week1Pct = Math.min(100, Math.round((next7Load / maxLoad) * 100));
  const week2Pct = Math.min(100, Math.round((next14Load / maxLoad) * 100));

  const riskColor =
    riskProfile.wellnessRisk === 'high' ? 'from-pink-500 to-rose-500' :
    riskProfile.wellnessRisk === 'medium' ? 'from-orange-400 to-amber-500' :
    'from-teal-500 to-cyan-500';

  const loadBarColor = (pct: number) =>
    pct >= 75 ? 'bg-red-500' : pct >= 45 ? 'bg-yellow-400' : 'bg-emerald-500';

  const tipIdx = Math.floor((new Date().getDate() + 1) % WELLNESS_TIPS.length);
  const tip = WELLNESS_TIPS[tipIdx];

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
            <div className="w-9 h-9 bg-pink-100 dark:bg-pink-900/40 rounded-xl flex items-center justify-center">
              <Heart size={20} className="text-pink-600 dark:text-pink-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wellness</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 ml-12">Work schedule, workload balance, and wellbeing insights.</p>
        </div>

        {/* Risk Banner */}
        <div className={`bg-gradient-to-r ${riskColor} rounded-xl p-5 mb-8 text-white flex items-center justify-between`}>
          <div>
            <p className="text-white/80 text-xs font-semibold uppercase tracking-wider mb-1">Wellness Risk Score</p>
            <p className="text-2xl font-bold">{riskProfile.wellnessRisk.charAt(0).toUpperCase() + riskProfile.wellnessRisk.slice(1)}</p>
            <p className="text-white/70 text-sm mt-1">Based on your work shifts and upcoming event density</p>
          </div>
          <Heart size={40} className="text-white/30" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{upcomingWorkShifts.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Upcoming Shifts</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className={`text-2xl font-bold ${next7Load >= 7 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>{next7Load}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Events This Week</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{next14Load}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Events Next Week</p>
          </div>
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{pastWorkShifts.length}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Past Shifts</p>
          </div>
        </div>

        {/* Workload Meter */}
        <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={18} className="text-yellow-500" />
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Workload Meter</h2>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400 font-medium">This week (next 7 days)</span>
                <span className={`font-semibold ${week1Pct >= 75 ? 'text-red-600 dark:text-red-400' : week1Pct >= 45 ? 'text-yellow-600 dark:text-yellow-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {next7Load} events
                </span>
              </div>
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${loadBarColor(week1Pct)}`}
                  style={{ width: `${week1Pct}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400 font-medium">Next week (days 8–14)</span>
                <span className={`font-semibold ${week2Pct >= 75 ? 'text-red-600 dark:text-red-400' : week2Pct >= 45 ? 'text-yellow-600 dark:text-yellow-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {next14Load} events
                </span>
              </div>
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${loadBarColor(week2Pct)}`}
                  style={{ width: `${week2Pct}%` }}
                />
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">Bar fills at 10 events/week (100%). Red = high load, yellow = moderate, green = manageable.</p>
        </div>

        {/* Two-column: Work Shifts + Academic Events conflict view */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">

          {/* Work Shifts */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase size={18} className="text-blue-500 dark:text-blue-400" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Work Shifts</h2>
            </div>
            {upcomingWorkShifts.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase size={32} className="text-gray-200 dark:text-gray-700 mx-auto mb-3" />
                <p className="text-sm text-gray-400 dark:text-gray-500">No work shifts found.</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Upload a work schedule to track shifts.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingWorkShifts.map(shift => (
                  <div key={shift.id} className={`flex items-center justify-between p-3 rounded-lg border ${doneIds.has(shift.id) ? 'opacity-50 border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/20' : 'border-gray-100 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30'}`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button onClick={() => toggleDone(shift.id)} className="text-gray-300 dark:text-gray-600 hover:text-green-500 flex-shrink-0">
                        {doneIds.has(shift.id) ? <CheckCircle2 size={17} className="text-green-500" /> : <Circle size={17} />}
                      </button>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold truncate ${doneIds.has(shift.id) ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{shift.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{getDayName(shift.date)}{shift.time ? ` · ${shift.time}` : ''}</p>
                      </div>
                    </div>
                    <CountdownBadge date={shift.date} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Academic Deadlines (for conflict awareness) */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Moon size={18} className="text-indigo-500 dark:text-indigo-400" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Academic Load</h2>
            </div>
            {academicUpcoming.length === 0 ? (
              <div className="text-center py-8">
                <Moon size={32} className="text-gray-200 dark:text-gray-700 mx-auto mb-3" />
                <p className="text-sm text-gray-400 dark:text-gray-500">No academic events found.</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Upload a syllabus to see your academic load.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {academicUpcoming.map(event => (
                  <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30 border border-gray-100 dark:border-gray-600">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{event.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{event.type.replace('_', ' ')} · {formatDateShort(event.date)}</p>
                    </div>
                    <CountdownBadge date={event.date} />
                  </div>
                ))}
                {academicUpcoming.length === 8 && (
                  <Link href="/dashboard" className="block text-center text-xs text-blue-600 dark:text-blue-400 hover:underline pt-1">
                    View all on Dashboard →
                  </Link>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Wellness Tip */}
        <div className="bg-pink-50 dark:bg-pink-950/20 border border-pink-200 dark:border-pink-800 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">{tip.icon}</span>
            <div>
              <p className="font-semibold text-pink-900 dark:text-pink-300 mb-1">{tip.title}</p>
              <p className="text-sm text-pink-800 dark:text-pink-400">{tip.body}</p>
            </div>
          </div>
        </div>

        {/* Upload CTA if no data */}
        {allEvents.length === 0 && (
          <div className="mt-6 text-center">
            <Link href="/dashboard/upload" className="inline-flex items-center px-5 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-medium transition-colors text-sm">
              Upload Documents to Get Started
            </Link>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
