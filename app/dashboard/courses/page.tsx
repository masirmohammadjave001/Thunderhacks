'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BookOpen, Plus, Trash2, Pencil, X, Loader, AlertCircle,
  User, Clock, MapPin, Hash, Calendar, RefreshCw, CheckCircle,
  ExternalLink, Sparkles,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { getCourses, addCourse, updateCourse, deleteCourse } from '@/lib/db/courses';
import { Course } from '@/types';

// ── Colour palette ──────────────────────────────────────────────────────────
const COLORS = [
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899',
  '#EF4444', '#F97316', '#F59E0B', '#10B981', '#14B8A6', '#06B6D4',
];

type FormData = {
  courseCode: string;
  courseName: string;
  instructor: string;
  credits: string;
  schedule: string;
  room: string;
  color: string;
};

const BLANK_FORM: FormData = {
  courseCode: '',
  courseName: '',
  instructor: '',
  credits: '',
  schedule: '',
  room: '',
  color: COLORS[0],
};

function courseToForm(c: Course): FormData {
  return {
    courseCode: c.courseCode,
    courseName: c.courseName,
    instructor: c.instructor ?? '',
    credits: c.credits !== undefined ? String(c.credits) : '',
    schedule: c.schedule ?? '',
    room: c.room ?? '',
    color: c.color,
  };
}

// ── Course card ──────────────────────────────────────────────────────────────
function CourseCard({
  course,
  onEdit,
  onDelete,
}: {
  course: Course;
  onEdit: (c: Course) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className="relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden group"
      style={{ borderLeft: `4px solid ${course.color}` }}
    >
      <div className="p-5">
        {/* Code + credits */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <span
            className="text-xs font-mono font-bold px-2 py-0.5 rounded"
            style={{ color: course.color, background: `${course.color}18` }}
          >
            {course.courseCode}
          </span>
          {course.credits !== undefined && (
            <span className="flex-shrink-0 text-xs text-gray-400 dark:text-gray-500">
              {course.credits} cr
            </span>
          )}
        </div>

        {/* Name */}
        <p className="text-base font-bold text-gray-900 dark:text-white mt-1.5 mb-3 leading-snug">
          {course.courseName}
        </p>

        {/* Details */}
        <div className="space-y-1.5">
          {course.instructor && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <User size={12} className="flex-shrink-0" />
              <span>{course.instructor}</span>
            </div>
          )}
          {course.schedule && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <Clock size={12} className="flex-shrink-0" />
              <span>{course.schedule}</span>
            </div>
          )}
          {course.room && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <MapPin size={12} className="flex-shrink-0" />
              <span>{course.room}</span>
            </div>
          )}
        </div>
      </div>

      {/* Edit / Delete — visible on hover */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(course)}
          className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          title="Edit"
        >
          <Pencil size={13} />
        </button>
        <button
          onClick={() => onDelete(course.id)}
          className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          title="Remove"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

// ── Add / Edit form ──────────────────────────────────────────────────────────
function CourseForm({
  initial,
  onSave,
  onCancel,
  saving,
}: {
  initial: FormData;
  onSave: (data: FormData) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<FormData>(initial);

  function set(key: keyof FormData, val: string) {
    setForm(prev => ({ ...prev, [key]: val }));
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
      <h3 className="font-bold text-gray-900 dark:text-white mb-4">
        {initial.courseCode ? 'Edit Course' : 'Add Course'}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Course Code */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Course Code <span className="text-red-500">*</span>
          </label>
          <input
            value={form.courseCode}
            onChange={e => set('courseCode', e.target.value.toUpperCase())}
            placeholder="e.g. COMP 4420"
            maxLength={20}
            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Course Name */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Course Name <span className="text-red-500">*</span>
          </label>
          <input
            value={form.courseName}
            onChange={e => set('courseName', e.target.value)}
            placeholder="e.g. Database Systems"
            maxLength={80}
            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Instructor */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Instructor
          </label>
          <input
            value={form.instructor}
            onChange={e => set('instructor', e.target.value)}
            placeholder="e.g. Dr. Smith"
            maxLength={60}
            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Credits */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Credits
          </label>
          <input
            value={form.credits}
            onChange={e => set('credits', e.target.value.replace(/\D/g, ''))}
            placeholder="e.g. 3"
            maxLength={2}
            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Schedule */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Schedule
          </label>
          <input
            value={form.schedule}
            onChange={e => set('schedule', e.target.value)}
            placeholder="e.g. MWF 10:00–11:30"
            maxLength={60}
            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Room */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
            Room / Building
          </label>
          <input
            value={form.room}
            onChange={e => set('room', e.target.value)}
            placeholder="e.g. E2 Room 302"
            maxLength={60}
            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Color picker */}
      <div className="mt-4">
        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">
          Colour
        </label>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => set('color', c)}
              className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                form.color === c
                  ? 'border-gray-900 dark:border-white scale-110'
                  : 'border-transparent'
              }`}
              style={{ background: c }}
              title={c}
            />
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 mt-5">
        <button
          onClick={() => onSave(form)}
          disabled={saving || !form.courseCode.trim() || !form.courseName.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
        >
          {saving && <Loader size={14} className="animate-spin" />}
          {saving ? 'Saving…' : 'Save Course'}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function CoursesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [userId, setUserId] = useState<string | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<FormData>(BLANK_FORM);
  const [saving, setSaving] = useState(false);

  // Google Calendar
  const [calConnected, setCalConnected] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncCount, setSyncCount] = useState<number | null>(null);
  const [calError, setCalError] = useState<string | null>(null);
  const [calSuccess, setCalSuccess] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractCount, setExtractCount] = useState<number | null>(null);

  // ── Init ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const id = localStorage.getItem('userId');
    setUserId(id);

    // Handle OAuth callback query params
    const connected = searchParams.get('connected');
    const err = searchParams.get('error');
    if (connected === 'true') setCalSuccess(true);
    if (err) {
      const msgs: Record<string, string> = {
        google_denied: 'Google Calendar access was denied.',
        not_configured: 'Google OAuth credentials are not set up yet.',
        token_exchange: 'Could not exchange the OAuth code. Check credentials.',
        db_error: 'Failed to save your Google tokens.',
        invalid_state: 'OAuth state mismatch.',
      };
      setCalError(msgs[err] ?? `OAuth error: ${err}`);
    }
    if (connected || err) {
      router.replace('/dashboard/courses');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadCourses = useCallback(async (id: string) => {
    try {
      const data = await getCourses(id);
      setCourses(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('does not exist') || msg.includes('42P01')) {
        setSetupRequired(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const checkCalStatus = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/calendar/status?userId=${id}`);
      const json = await res.json();
      setCalConnected(json.connected);
      setLastSynced(json.lastSynced ?? null);
    } catch {
      // non-critical — ignore
    }
  }, []);

  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    loadCourses(userId);
    checkCalStatus(userId);
  }, [userId, loadCourses, checkCalStatus]);

  // ── Course CRUD ────────────────────────────────────────────────────────
  function openAdd() {
    setEditCourse(null);
    setFormData(BLANK_FORM);
    setShowForm(true);
  }

  function openEdit(course: Course) {
    setEditCourse(course);
    setFormData(courseToForm(course));
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditCourse(null);
  }

  async function handleSave(data: FormData) {
    if (!userId) return;
    setSaving(true);
    try {
      const payload = {
        courseCode: data.courseCode.trim(),
        courseName: data.courseName.trim(),
        instructor: data.instructor.trim() || undefined,
        credits: data.credits ? parseInt(data.credits) : undefined,
        schedule: data.schedule.trim() || undefined,
        room: data.room.trim() || undefined,
        color: data.color,
      };

      if (editCourse) {
        const updated = await updateCourse(editCourse.id, payload);
        setCourses(prev => prev.map(c => (c.id === updated.id ? updated : c)));
      } else {
        const created = await addCourse(userId, payload);
        setCourses(prev => [...prev, created]);
      }
      closeForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this course?')) return;
    try {
      await deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    }
  }

  // ── Google Calendar sync ───────────────────────────────────────────────
  async function handleSync() {
    if (!userId) return;
    setSyncing(true);
    setCalError(null);
    setSyncCount(null);
    try {
      const res = await fetch('/api/calendar/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Sync failed');
      setSyncCount(json.synced);
      setLastSynced(new Date().toISOString());
      setCalSuccess(true);
    } catch (err) {
      setCalError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  }

  // ── AI course extraction ──────────────────────────────────────────────
  async function handleExtract() {
    if (!userId) return;
    setExtracting(true);
    setCalError(null);
    setExtractCount(null);
    try {
      const res = await fetch('/api/calendar/extract-courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Extraction failed');
      setExtractCount(json.courses?.length ?? 0);
      // Reload courses list
      await loadCourses(userId);
    } catch (err) {
      setCalError(err instanceof Error ? err.message : 'Extraction failed');
    } finally {
      setExtracting(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex justify-center">
        <Loader className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
              <BookOpen size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Courses</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Your enrolled courses this semester.</p>
            </div>
          </div>
          {!setupRequired && (
            <button
              onClick={openAdd}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <Plus size={16} />
              Add Course
            </button>
          )}
        </div>

        {/* DB setup banner */}
        {setupRequired && (
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-5 mb-8">
            <div className="flex gap-3">
              <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900 dark:text-amber-300 mb-1">Database table not set up yet</p>
                <p className="text-sm text-amber-800 dark:text-amber-400 mb-3">
                  Run the following SQL in your Supabase SQL Editor to enable the Courses feature:
                </p>
                <pre className="text-xs bg-amber-100 dark:bg-amber-900/30 rounded-lg p-3 overflow-x-auto text-amber-900 dark:text-amber-200 font-mono whitespace-pre-wrap">{`CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_code TEXT NOT NULL,
  course_name TEXT NOT NULL,
  instructor TEXT,
  credits INTEGER,
  schedule TEXT,
  room TEXT,
  color TEXT DEFAULT '#3B82F6',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_courses_user_id ON courses(user_id);

CREATE TABLE IF NOT EXISTS google_tokens (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expiry_date BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`}</pre>
                <button
                  onClick={() => { setSetupRequired(false); setLoading(true); if (userId) loadCourses(userId); }}
                  className="mt-3 px-3 py-1.5 text-sm bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors"
                >
                  I&apos;ve run the SQL — retry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl p-4 flex gap-3 mb-6">
            <AlertCircle size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600"><X size={16} /></button>
          </div>
        )}

        {/* Add / Edit form */}
        {showForm && (
          <CourseForm
            initial={formData}
            onSave={handleSave}
            onCancel={closeForm}
            saving={saving}
          />
        )}

        {/* Courses grid */}
        {!setupRequired && (
          <>
            {courses.length === 0 && !showForm ? (
              <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 mb-8">
                <BookOpen size={40} className="text-gray-200 dark:text-gray-700 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No courses added yet.</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">Add your courses manually or sync from Google Calendar.</p>
                <button
                  onClick={openAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <Plus size={15} /> Add your first course
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {courses.map(course => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── Google Calendar card ──────────────────────────────────────── */}
        {!setupRequired && (
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
            <div className="flex items-start gap-4">
              {/* Google Calendar icon (SVG colour) */}
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                <Calendar size={22} className="text-blue-600 dark:text-blue-400" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Google Calendar</h2>
                  {calConnected && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                      <CheckCircle size={11} /> Connected
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Connect your Google Calendar to automatically pull your events (assignments, exams, shifts) into CampusIQ instead of uploading documents manually. You can still upload documents — both sources are combined.
                </p>

                {/* Success / error notices */}
                {calSuccess && syncCount !== null && (
                  <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2 mb-3">
                    <CheckCircle size={15} />
                    Synced {syncCount} event{syncCount !== 1 ? 's' : ''} from Google Calendar.
                  </div>
                )}
                {extractCount !== null && (
                  <div className="flex items-center gap-2 text-sm text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg px-3 py-2 mb-3">
                    <Sparkles size={15} />
                    {extractCount === 0
                      ? 'No new courses detected (all already added).'
                      : `AI detected and added ${extractCount} new course${extractCount !== 1 ? 's' : ''}!`}
                  </div>
                )}
                {calSuccess && syncCount === null && (
                  <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2 mb-3">
                    <CheckCircle size={15} />
                    Google Calendar connected successfully! Click &quot;Sync Now&quot; to import your events.
                  </div>
                )}
                {calError && (
                  <div className="flex items-center gap-2 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2 mb-3">
                    <AlertCircle size={15} />
                    {calError}
                  </div>
                )}

                {/* How it works bullet */}
                <ul className="text-xs text-gray-400 dark:text-gray-500 space-y-1 mb-4">
                  <li>• Events are fetched from your <strong>primary</strong> calendar (next 90 days)</li>
                  <li>• Titles are auto-classified as assignments, exams, shifts, etc.</li>
                  <li>• Syncing replaces any previously imported calendar events</li>
                  <li>• Read-only access — CampusIQ never writes to your calendar</li>
                </ul>

                {/* Requires setup notice */}
                {!process.env.NEXT_PUBLIC_GOOGLE_CONFIGURED && !calConnected && (
                  <div className="bg-gray-50 dark:bg-gray-700/40 rounded-lg px-3 py-2.5 text-xs text-gray-500 dark:text-gray-400 mb-4 font-mono">
                    <span className="font-semibold text-gray-700 dark:text-gray-300 not-italic">Setup required:</span> Add <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> to <code>.env.local</code>, then restart the dev server. See the README for Google Cloud Console instructions.
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-3 flex-wrap">
                  {!calConnected ? (
                    <button
                      onClick={() => userId && (window.location.href = `/api/auth/google?userId=${userId}`)}
                      disabled={!userId}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      <ExternalLink size={14} />
                      Connect Google Calendar
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={handleSync}
                        disabled={syncing || extracting}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                        {syncing ? 'Syncing…' : 'Sync Now'}
                      </button>
                      <button
                        onClick={handleExtract}
                        disabled={extracting || syncing}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
                        title="Use AI to detect your courses from synced events"
                      >
                        <Sparkles size={14} className={extracting ? 'animate-pulse' : ''} />
                        {extracting ? 'Detecting…' : 'Extract Courses with AI'}
                      </button>
                      <button
                        onClick={() => userId && (window.location.href = `/api/auth/google?userId=${userId}`)}
                        className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg text-sm transition-colors"
                      >
                        <Hash size={14} />
                        Reconnect
                      </button>
                    </>
                  )}
                </div>

                {lastSynced && calConnected && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                    Last synced: {new Date(lastSynced).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
