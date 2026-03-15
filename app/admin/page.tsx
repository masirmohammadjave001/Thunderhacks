'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle, Loader, Users, TrendingUp, ShieldAlert,
  ChevronDown, ChevronUp, RefreshCw, Flag, Lightbulb,
  CheckCircle2
} from 'lucide-react';
import { getSupabaseStatus } from '@/lib/supabase';
import { getAllStudentSummaries, StudentSummary } from '@/lib/db/adminQueries';
import { StudentAIProfile } from '@/app/api/admin/analyze/route';

// ─── Local professor credential ────────────────────────────────────────────
const PROF_EMPLOYEE_ID = 'PROF-2026';

// ─── Helpers ────────────────────────────────────────────────────────────────
function riskBadge(risk: 'low' | 'medium' | 'high') {
  const map = {
    high: 'bg-red-100 text-red-700 border border-red-200',
    medium: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    low: 'bg-green-100 text-green-700 border border-green-200',
  };
  return `inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${map[risk]}`;
}

function standingBadge(s: StudentAIProfile['academicStanding']) {
  const map = {
    excellent: 'bg-emerald-100 text-emerald-700',
    good: 'bg-blue-100 text-blue-700',
    concerning: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-200 text-red-800 font-bold',
  };
  return `text-xs px-2 py-0.5 rounded-full ${map[s]}`;
}

function scoreBar(score: number) {
  const color = score >= 70 ? 'bg-red-500' : score >= 40 ? 'bg-yellow-400' : 'bg-green-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-xs font-mono text-gray-500 dark:text-gray-400 w-7 text-right">{score}</span>
    </div>
  );
}

// ─── Prof login gate ─────────────────────────────────────────────────────────
function ProfLogin({ onLogin }: { onLogin: () => void }) {
  const [value, setValue] = useState('');
  const [err, setErr] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (value.trim() === PROF_EMPLOYEE_ID) {
      sessionStorage.setItem('campusiq_prof', '1');
      onLogin();
    } else {
      setErr('Invalid employee ID.');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-2xl shadow-lg p-10 w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-600 text-white rounded-xl p-2.5">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Professor Access</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">CampusIQ Admin Portal</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Employee ID</label>
            <input
              type="text"
              value={value}
              onChange={e => { setValue(e.target.value); setErr(''); }}
              placeholder="e.g. PROF-2026"
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              autoFocus
            />
            {err && <p className="text-red-600 text-xs mt-1">{err}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}

// ─── Student card ────────────────────────────────────────────────────────────
function StudentCard({ summary, profile, analyzing }: {
  summary: StudentSummary;
  profile: StudentAIProfile | null;
  analyzing: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`border dark:border-gray-700 rounded-xl overflow-hidden transition-all ${
      profile?.overallRisk === 'high'
        ? 'border-l-4 border-l-red-500'
        : profile?.overallRisk === 'medium'
        ? 'border-l-4 border-l-yellow-400'
        : profile
        ? 'border-l-4 border-l-green-500'
        : 'border-l-4 border-l-gray-200'
    } bg-white dark:bg-gray-800`}>
      {/* Header row */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          {(summary.name ?? summary.email ?? summary.studentId ?? 'S').charAt(0).toUpperCase()}
        </div>

        {/* Identity */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-white text-sm">
              {summary.name}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">{summary.studentId}</span>
            {profile && <span className={riskBadge(profile.overallRisk)}>{profile.overallRisk} risk</span>}
            {profile && <span className={standingBadge(profile.academicStanding)}>{profile.academicStanding}</span>}
            {profile?.flags && profile.flags.length > 0 && (
              <span className="bg-red-50 text-red-600 border border-red-200 text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                <Flag size={9} /> {profile.flags.length} flag{profile.flags.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            <span>{summary.program} · Y{summary.year}</span>
            <span>GPA {summary.gpa.toFixed(1)}</span>
            <span>{summary.attendanceRate}% attendance</span>
            {summary.overdueCount > 0 && (
              <span className="text-red-500 flex items-center gap-1"><AlertCircle size={11} /> {summary.overdueCount} overdue</span>
            )}
            {!summary.hasAccount && (
              <span className="text-gray-400 italic">no account</span>
            )}
          </div>
        </div>

        {/* Risk score bar */}
        <div className="w-28 hidden sm:block">
          {profile ? scoreBar(profile.riskScore) : (
            analyzing
              ? <Loader size={14} className="animate-spin text-gray-400 mx-auto" />
              : <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full" />
          )}
        </div>

        {open ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />}
      </button>

      {/* Expanded detail */}
      {open && profile && (
        <div className="px-5 pb-5 pt-1 border-t dark:border-gray-700 space-y-5">
          {/* Wellness/academic stats row */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
            {[
              { label: 'GPA', value: summary.gpa.toFixed(1), color: summary.gpa >= 3.5 ? 'text-green-600' : summary.gpa >= 2.5 ? 'text-yellow-600' : 'text-red-600' },
              { label: 'Attendance', value: `${summary.attendanceRate}%`, color: summary.attendanceRate >= 85 ? 'text-green-600' : summary.attendanceRate >= 70 ? 'text-yellow-600' : 'text-red-600' },
              { label: 'Wellness', value: `${summary.wellnessCheckScore}/100`, color: summary.wellnessCheckScore >= 70 ? 'text-green-600' : summary.wellnessCheckScore >= 50 ? 'text-yellow-600' : 'text-red-600' },
              { label: 'Fin. Stress', value: `${summary.financialStressLevel}/5`, color: summary.financialStressLevel <= 2 ? 'text-green-600' : summary.financialStressLevel <= 3 ? 'text-yellow-600' : 'text-red-600' },
              { label: 'Work hrs/wk', value: `${summary.partTimeWorkHours}h`, color: summary.partTimeWorkHours <= 15 ? 'text-green-600' : summary.partTimeWorkHours <= 25 ? 'text-yellow-600' : 'text-red-600' },
              { label: 'Commute', value: `${summary.commuteMinutes}min`, color: summary.commuteMinutes <= 30 ? 'text-green-600' : summary.commuteMinutes <= 50 ? 'text-yellow-600' : 'text-red-600' },
            ].map(s => (
              <div key={s.label} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2 text-center">
                <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{profile.summary}</p>

          {profile.flags.length > 0 && (
            <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg p-3">
              <p className="text-xs font-bold text-red-700 dark:text-red-400 mb-1.5 flex items-center gap-1"><Flag size={12} /> Urgent Flags</p>
              <ul className="space-y-1">
                {profile.flags.map((f, i) => <li key={i} className="text-xs text-red-700 dark:text-red-300">• {f}</li>)}
              </ul>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1.5 flex items-center gap-1"><CheckCircle2 size={12} /> Strengths</p>
              <ul className="space-y-1">
                {profile.strengths.map((s, i) => <li key={i} className="text-xs text-gray-600 dark:text-gray-300">• {s}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-orange-600 dark:text-orange-400 mb-1.5 flex items-center gap-1"><AlertCircle size={12} /> Concerns</p>
              <ul className="space-y-1">
                {profile.concerns.map((c, i) => <li key={i} className="text-xs text-gray-600 dark:text-gray-300">• {c}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-1.5 flex items-center gap-1"><Lightbulb size={12} /> Recommendations</p>
              <ul className="space-y-1">
                {profile.recommendations.map((r, i) => <li key={i} className="text-xs text-gray-600 dark:text-gray-300">• {r}</li>)}
              </ul>
            </div>
          </div>

          {summary.enrolledCourses.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5">Enrolled Courses</p>
              <div className="flex flex-wrap gap-2">
                {summary.enrolledCourses.map((c, i) => (
                  <span key={i} className="text-xs bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900">
                    {c.courseCode}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {open && !profile && analyzing && (
        <div className="px-5 pb-4 pt-1 border-t dark:border-gray-700 flex items-center gap-2 text-sm text-gray-500">
          <Loader size={14} className="animate-spin" /> Analyzing with AI…
        </div>
      )}
      {open && !profile && !analyzing && (
        <div className="px-5 pb-4 pt-1 border-t dark:border-gray-700 text-sm text-gray-500">
          No AI profile generated yet.
        </div>
      )}
    </div>
  );
}

// ─── Main admin page ─────────────────────────────────────────────────────────
export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [profiles, setProfiles] = useState<Record<string, StudentAIProfile>>({});
  const [analyzingIds, setAnalyzingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterRisk, setFilterRisk] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [sortBy, setSortBy] = useState<'risk' | 'overdue' | 'studentId'>('risk');
  const supabaseStatus = getSupabaseStatus();

  // Restore session
  useEffect(() => {
    if (sessionStorage.getItem('campusiq_prof') === '1') setAuthed(true);
  }, []);

  const analyzeOne = useCallback(async (student: StudentSummary): Promise<void> => {
    setAnalyzingIds(prev => new Set(prev).add(student.id));
    try {
      const res = await fetch('/api/admin/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student),
      });
      if (res.ok) {
        const profile: StudentAIProfile = await res.json();
        setProfiles(prev => ({ ...prev, [student.id]: profile }));
      }
    } finally {
      setAnalyzingIds(prev => { const n = new Set(prev); n.delete(student.id); return n; });
    }
  }, []);

  const loadStudents = useCallback(async () => {
    if (!supabaseStatus.isConfigured) { setError('Supabase not configured.'); return; }
    setLoading(true);
    setError(null);
    try {
      const data = await getAllStudentSummaries();
      setStudents(data);
      // Stagger AI analysis to avoid rate limiting
      data.forEach((s, i) => setTimeout(() => analyzeOne(s), i * 600));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [supabaseStatus.isConfigured, analyzeOne]);

  useEffect(() => {
    if (authed) loadStudents();
  }, [authed, loadStudents]);

  if (!authed) return <ProfLogin onLogin={() => setAuthed(true)} />;

  // ── Derived stats ──
  const profiled = Object.values(profiles);
  const highCount = profiled.filter(p => p.overallRisk === 'high').length;
  const medCount = profiled.filter(p => p.overallRisk === 'medium').length;
  const lowCount = profiled.filter(p => p.overallRisk === 'low').length;
  const avgScore = profiled.length
    ? Math.round(profiled.reduce((a, p) => a + p.riskScore, 0) / profiled.length)
    : 0;
  const totalOverdue = students.reduce((a, s) => a + s.overdueCount, 0);

  // ── Filter + sort ──
  let displayStudents = [...students];
  if (filterRisk !== 'all') {
    displayStudents = displayStudents.filter(s => profiles[s.id]?.overallRisk === filterRisk);
  }
  displayStudents.sort((a, b) => {
    if (sortBy === 'risk') {
      const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
      return (order[profiles[a.id]?.overallRisk ?? ''] ?? 3) - (order[profiles[b.id]?.overallRisk ?? ''] ?? 3);
    }
    if (sortBy === 'overdue') return b.overdueCount - a.overdueCount;
    return (a.studentId || '').localeCompare(b.studentId || '');
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Professor Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            AI-powered student risk analysis · {students.length} student{students.length !== 1 ? 's' : ''} loaded
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadStudents}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>

        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg flex gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={18} />
          <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {[
          { label: 'Total Students', value: students.length, icon: <Users size={18} />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40' },
          { label: 'High Risk', value: highCount, icon: <ShieldAlert size={18} />, color: 'text-red-600 bg-red-50 dark:bg-red-950/40' },
          { label: 'Medium Risk', value: medCount, icon: <TrendingUp size={18} />, color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40' },
          { label: 'Low Risk', value: lowCount, icon: <CheckCircle2 size={18} />, color: 'text-green-600 bg-green-50 dark:bg-green-950/40' },
          { label: 'Total Overdue', value: totalOverdue, icon: <Flag size={18} />, color: 'text-orange-600 bg-orange-50 dark:bg-orange-950/40' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-xl p-4 ${stat.color.split(' ').slice(1).join(' ')}`}>
            <div className={stat.color.split(' ')[0]}>{stat.icon}</div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Risk distribution bar */}
      {profiled.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300">Class Risk Distribution</h2>
            <span className="text-xs text-gray-400">Avg score: <strong className="text-gray-700 dark:text-gray-200">{avgScore}</strong>/100</span>
          </div>
          <div className="flex rounded-full overflow-hidden h-4">
            {highCount > 0 && (
              <div className="bg-red-500 flex items-center justify-center text-white text-[10px] font-bold" style={{ width: `${(highCount / students.length) * 100}%` }}>
                {highCount > 1 ? highCount : ''}
              </div>
            )}
            {medCount > 0 && (
              <div className="bg-yellow-400 flex items-center justify-center text-white text-[10px] font-bold" style={{ width: `${(medCount / students.length) * 100}%` }}>
                {medCount > 1 ? medCount : ''}
              </div>
            )}
            {lowCount > 0 && (
              <div className="bg-green-500 flex items-center justify-center text-white text-[10px] font-bold" style={{ width: `${(lowCount / students.length) * 100}%` }}>
                {lowCount > 1 ? lowCount : ''}
              </div>
            )}
            {profiled.length < students.length && (
              <div className="bg-gray-200 dark:bg-gray-600 flex-1" />
            )}
          </div>
          <div className="flex gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> High</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> Medium</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Low</span>
            {profiled.length < students.length && (
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300 inline-block" /> Pending…</span>
            )}
          </div>
        </div>
      )}

      {/* Filter + sort controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex gap-1 text-sm">
          {(['all', 'high', 'medium', 'low'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterRisk(f)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterRisk === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 border dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span>Sort:</span>
          {(['risk', 'overdue', 'studentId'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`px-2 py-1 rounded ${sortBy === s ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'hover:text-gray-900 dark:hover:text-white'}`}
            >
              {s === 'studentId' ? 'ID' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Student list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader className="animate-spin text-blue-600" size={32} />
        </div>
      ) : displayStudents.length === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          {students.length === 0
            ? 'No students found. Students need to sign up and upload documents first.'
            : `No students match the "${filterRisk}" risk filter.`}
        </div>
      ) : (
        <div className="space-y-3">
          {displayStudents.map(s => (
            <StudentCard
              key={s.id}
              summary={s}
              profile={profiles[s.id] || null}
              analyzing={analyzingIds.has(s.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
