'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Calendar, TrendingUp, Loader, Sparkles, CheckCircle2, Circle, Trash2, Upload, FileText } from 'lucide-react';
import { getSupabaseStatus } from '@/lib/supabase';
import { getUpcomingApprovedEvents, deleteAllUserEvents } from '@/lib/db/approvedEvents';
import { calculateRiskProfile } from '@/lib/riskCalculator';
import { formatDateShort, daysUntil } from '@/lib/dateUtils';
import { ApprovedEvent, StudentRiskProfile } from '@/types';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import ChatWidget from '@/chatbot-prototype/components/ChatWidget';

function generateAITip(events: ApprovedEvent[], riskProfile: StudentRiskProfile | null): { title: string; body: string; color: string } {
  const urgent = events.filter(e => daysUntil(e.date) >= 0 && daysUntil(e.date) <= 3);
  const exams = events.filter(e => e.type === 'exam' && daysUntil(e.date) >= 0);
  const overdue = events.filter(e => daysUntil(e.date) < 0);
  const financial = events.filter(e => e.type === 'financial' && daysUntil(e.date) >= 0);

  if (overdue.length > 0) {
    return {
      title: '⚠️ Overdue items need attention',
      body: `You have ${overdue.length} overdue item${overdue.length > 1 ? 's' : ''}. Review them now and reach out to your professor or advisor if you need an extension.`,
      color: 'from-red-500 to-orange-500',
    };
  }
  if (exams.length > 0 && daysUntil(exams[0].date) <= 7) {
    return {
      title: '📚 Exam coming up — start early',
      body: `"${exams[0].title}" is in ${daysUntil(exams[0].date)} day${daysUntil(exams[0].date) !== 1 ? 's' : ''}. Break your study material into daily chunks now — even 30 min/day makes a big difference.`,
      color: 'from-purple-500 to-indigo-500',
    };
  }
  if (urgent.length >= 3) {
    return {
      title: '🔥 Busy week ahead — prioritize',
      body: `You have ${urgent.length} deadlines in the next 3 days. Write them down in order of importance and tackle the hardest one first while your energy is high.`,
      color: 'from-orange-500 to-yellow-500',
    };
  }
  if (financial.length > 0) {
    return {
      title: '💰 Financial deadline approaching',
      body: `Don't let "${financial[0].title}" slip through. Financial deadlines often can't be extended — mark your calendar and set a phone reminder right now.`,
      color: 'from-emerald-500 to-teal-500',
    };
  }
  if (riskProfile?.overallRisk === 'high') {
    return {
      title: '🧠 High stress load detected',
      body: `Your schedule looks intense. Block 20 minutes today just for yourself — a walk, music, anything offline. Sustainable performance requires recovery time.`,
      color: 'from-pink-500 to-rose-500',
    };
  }
  if (events.length === 0) {
    return {
      title: '📄 Upload your first document',
      body: `Upload a syllabus, schedule, or financial aid letter and CampusIQ will automatically extract all your deadlines and build your personalized timeline.`,
      color: 'from-blue-500 to-cyan-500',
    };
  }
  return {
    title: '✅ You\'re on top of things',
    body: `No urgent deadlines right now. Use this window to get ahead — review upcoming assignments, connect with study groups, or explore scholarship opportunities.`,
    color: 'from-green-500 to-teal-500',
  };
}

function CountdownBadge({ date }: { date: string }) {
  const days = daysUntil(date);
  if (days < 0) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">Overdue</span>;
  if (days === 0) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-500 text-white">Today!</span>;
  if (days === 1) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-700">Tomorrow</span>;
  if (days <= 3) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-orange-50 text-orange-600">In {days} days</span>;
  if (days <= 7) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700">In {days} days</span>;
  return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">In {days} days</span>;
}

function WeekStrip({ events }: { events: ApprovedEvent[] }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6 mb-8">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">This Week</h2>
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, i) => {
          const dateStr = day.toISOString().split('T')[0];
          const dayEvents = events.filter(e => e.date === dateStr);
          const isToday = i === 0;
          return (
            <div key={i} className={`rounded-lg p-2 text-center ${isToday ? 'bg-blue-600 text-white' : 'bg-gray-50 dark:bg-gray-700/50'}`}>
              <p className={`text-xs font-medium ${isToday ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>{dayNames[day.getDay()]}</p>
              <p className={`text-lg font-bold my-1 ${isToday ? 'text-white' : 'text-gray-800 dark:text-gray-100'}`}>{day.getDate()}</p>
              {dayEvents.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {dayEvents.slice(0, 2).map((e, j) => (
                    <div key={j} className={`text-xs rounded px-1 truncate ${isToday ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-700'}`} title={e.title}>
                      {e.title.length > 8 ? e.title.slice(0, 7) + '…' : e.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && <p className={`text-xs ${isToday ? 'text-blue-200' : 'text-gray-400 dark:text-gray-500'}`}>+{dayEvents.length - 2}</p>}
                </div>
              ) : (
                <div className="h-4" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [events, setEvents] = useState<ApprovedEvent[]>([]);
  const [riskProfile, setRiskProfile] = useState<StudentRiskProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [resetting, setResetting] = useState(false);
  const supabaseStatus = getSupabaseStatus();

  useEffect(() => {
    const id = localStorage.getItem('userId');
    setUserId(id);
    const saved = localStorage.getItem('campusiq_done_ids');
    if (saved) {
      try { setDoneIds(new Set(JSON.parse(saved))); } catch {}
    }
  }, []);

  function toggleDone(id: string) {
    setDoneIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      localStorage.setItem('campusiq_done_ids', JSON.stringify([...next]));
      return next;
    });
  }

  async function handleReset() {
    if (!userId) return;
    if (!confirm('Delete all dashboard events? This cannot be undone.')) return;
    setResetting(true);
    try {
      await deleteAllUserEvents(userId);
      setEvents([]);
      setRiskProfile(null);
      setDoneIds(new Set());
      localStorage.removeItem('campusiq_done_ids');
    } catch (err) {
      alert('Reset failed: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setResetting(false);
    }
  }

  useEffect(() => {
    async function loadData() {
      if (!userId) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);

      try {
        if (!supabaseStatus.isConfigured) {
          setError('Supabase is not configured. Please set environment variables.');
          setLoading(false);
          return;
        }

        // Fetch approved events
        const upcomingEvents = await getUpcomingApprovedEvents(userId);
        setEvents(upcomingEvents);

        // Calculate risk profile based on events
        const calculatedRisk = calculateRiskProfile(upcomingEvents);
        setRiskProfile(calculatedRisk as unknown as StudentRiskProfile);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load dashboard data';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [userId, supabaseStatus.isConfigured]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center min-h-96">
          <Loader className="animate-spin" size={32} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex gap-4">
          <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
          <div>
            <h3 className="font-bold text-red-900 mb-1">Error Loading Dashboard</h3>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate summary stats — exclude items already marked done
  const upcomingCount = events.filter(e => !doneIds.has(e.id) && daysUntil(e.date) >= 0 && daysUntil(e.date) <= 7).length;
  const examsCount = events.filter(e => !doneIds.has(e.id) && e.type === 'exam').length;
  const assignmentsCount = events.filter(e => !doneIds.has(e.id) && e.type === 'assignment').length;
  const tip = generateAITip(events, riskProfile);

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Student Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's your academic overview.</p>
        </div>
        <button
          onClick={handleReset}
          disabled={resetting || events.length === 0}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0 mt-1"
        >
          <Trash2 size={16} />
          {resetting ? 'Resetting...' : 'Reset Dashboard'}
        </button>
      </div>

      {/* AI Tip of the Day */}
      <div className={`bg-gradient-to-r ${tip.color} rounded-xl p-6 mb-8 text-white shadow-lg`}>
        <div className="flex items-start gap-3">
          <Sparkles size={24} className="flex-shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold mb-1">{tip.title}</h2>
            <p className="text-white/90 text-sm leading-relaxed">{tip.body}</p>
          </div>
        </div>
      </div>

      {/* Risk Score Cards */}
      {riskProfile && (
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className={`rounded-lg p-6 ${riskProfile.overallRisk === 'high' ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900' : riskProfile.overallRisk === 'medium' ? 'bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-200 dark:border-yellow-900' : 'bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900'}`}>
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Overall Risk</div>
            <div className={`text-3xl font-bold ${riskProfile.overallRisk === 'high' ? 'text-red-700 dark:text-red-400' : riskProfile.overallRisk === 'medium' ? 'text-yellow-700 dark:text-yellow-400' : 'text-green-700 dark:text-green-400'}`}>
              {riskProfile.overallRisk.charAt(0).toUpperCase() + riskProfile.overallRisk.slice(1)}
            </div>
          </div>

          <div className="rounded-lg p-6 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Academic Risk</div>
            <div className={`text-lg font-bold ${riskProfile.academicRisk === 'high' ? 'text-red-700 dark:text-red-400' : riskProfile.academicRisk === 'medium' ? 'text-yellow-700 dark:text-yellow-400' : 'text-green-700 dark:text-green-400'}`}>
              {riskProfile.academicRisk.charAt(0).toUpperCase() + riskProfile.academicRisk.slice(1)}
            </div>
          </div>

          <div className="rounded-lg p-6 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Financial Risk</div>
            <div className={`text-lg font-bold ${riskProfile.financialRisk === 'high' ? 'text-red-700 dark:text-red-400' : riskProfile.financialRisk === 'medium' ? 'text-yellow-700 dark:text-yellow-400' : 'text-green-700 dark:text-green-400'}`}>
              {riskProfile.financialRisk.charAt(0).toUpperCase() + riskProfile.financialRisk.slice(1)}
            </div>
          </div>

          <div className="rounded-lg p-6 bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-900">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Wellness Risk</div>
            <div className={`text-lg font-bold ${riskProfile.wellnessRisk === 'high' ? 'text-red-700 dark:text-red-400' : riskProfile.wellnessRisk === 'medium' ? 'text-yellow-700 dark:text-yellow-400' : 'text-green-700 dark:text-green-400'}`}>
              {riskProfile.wellnessRisk.charAt(0).toUpperCase() + riskProfile.wellnessRisk.slice(1)}
            </div>
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">Upcoming (7 days)</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{upcomingCount}</p>
            </div>
            <Calendar className="text-blue-600 dark:text-blue-400" size={32} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">Exams</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{examsCount}</p>
            </div>
            <TrendingUp className="text-orange-600 dark:text-orange-400" size={32} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 border border-transparent dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">Assignments</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{assignmentsCount}</p>
            </div>
            <AlertCircle className="text-purple-600 dark:text-purple-400" size={32} />
          </div>
        </div>
      </div>

      {/* Week Strip */}
      <WeekStrip events={events} />

      {/* Risk Factors */}
      {riskProfile && riskProfile.riskFactors.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Risk Factors</h2>
          <div className="space-y-2">
            {riskProfile.riskFactors.map((factor, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                <AlertCircle size={16} className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" />
                <p className="text-gray-700 dark:text-gray-300">{factor}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Actions */}
      {riskProfile && riskProfile.recommendedActions.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recommended Actions</h2>
          <div className="space-y-2">
            {riskProfile.recommendedActions.map((action, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded border-l-4 border-blue-600">
                <TrendingUp size={16} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
                <p className="text-gray-700 dark:text-gray-300">{action}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Events List */}
      <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow dark:shadow-none p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Upcoming Events</h2>
        {events.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No approved events yet. Start by uploading documents!</p>
            <Link href="/dashboard/upload" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Upload Documents
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {events.slice(0, 10).map((event) => (
              <div key={event.id} className={`p-4 border rounded-lg transition-colors ${doneIds.has(event.id) ? 'border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/20 opacity-60' : 'border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600 dark:bg-gray-700/30'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-start gap-3 flex-1">
                    <button
                      onClick={() => toggleDone(event.id)}
                      className="mt-0.5 flex-shrink-0 text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400 transition-colors"
                      aria-label={doneIds.has(event.id) ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {doneIds.has(event.id)
                        ? <CheckCircle2 size={20} className="text-green-600 dark:text-green-400" />
                        : <Circle size={20} />}
                    </button>
                    <div>
                      <h3 className={`font-bold ${doneIds.has(event.id) ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{event.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{event.type}</p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <p className="font-medium text-gray-900 dark:text-white">{formatDateShort(event.date)}</p>
                    {event.time && <p className="text-sm text-gray-600 dark:text-gray-400">{event.time}</p>}
                    <CountdownBadge date={event.date} />
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 ml-8">{event.description}</p>

                {/* Assignment submission panel */}
                {event.type === 'assignment' && !doneIds.has(event.id) && (
                  <div className="mt-4 ml-8 pt-4 border-t border-gray-100 dark:border-gray-600">
                    <div className="flex items-center gap-2 mb-3">
                      <FileText size={14} className="text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wide">Submit Assignment</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3 mb-3 text-xs text-gray-500 dark:text-gray-400">
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded p-2">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Due: </span>{formatDateShort(event.date)}{event.time ? ` at ${event.time}` : ''}
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded p-2">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Type: </span>Assignment
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 cursor-pointer px-3 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <Upload size={13} />
                        Attach file
                        <input type="file" className="hidden" />
                      </label>
                      <button
                        onClick={() => toggleDone(event.id)}
                        className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                      >
                        Mark Submitted
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {events.length > 10 && (
              <p className="text-center text-gray-600 dark:text-gray-400 pt-4">+{events.length - 10} more events</p>
            )}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link href="/dashboard/upload" className="block p-6 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/40 dark:to-cyan-950/40 border-2 border-blue-200 dark:border-blue-800 rounded-lg hover:border-blue-600 dark:hover:border-blue-500 transition-colors">
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">Upload New Documents</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Add more syllabi, schedules, or financial documents for analysis</p>
        </Link>
        <Link href="/admin" className="block p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/40 dark:to-pink-950/40 border-2 border-purple-200 dark:border-purple-800 rounded-lg hover:border-purple-600 dark:hover:border-purple-500 transition-colors">
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">Admin Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm">View university retention analytics and student insights</p>
        </Link>
      </div>
      </div>
      <ChatWidget documentState={{ transcript: null, financialAid: null }} />
    </ProtectedRoute>
  );
}
