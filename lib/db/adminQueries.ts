/**
 * Admin-level Supabase queries
 * Uses demo_students as the primary source (all 10 always shown).
 * Joins users table by student_id to get UUID, then pulls live events/courses/docs.
 */

import { supabase, getSupabaseStatus } from '@/lib/supabase';

export interface StudentSummary {
  id: string;               // UUID if account exists, else student_id
  studentId: string;
  name: string;
  program: string;
  year: number;
  // rich academic/wellness data from demo_students
  gpa: number;
  attendanceRate: number;
  financialStressLevel: number;  // 1–5
  wellnessCheckScore: number;    // 0–100
  partTimeWorkHours: number;
  commuteMinutes: number;
  // live app data (0/empty if no account)
  hasAccount: boolean;
  email: string | null;
  totalEvents: number;
  assignmentCount: number;
  examCount: number;
  overdueCount: number;
  upcomingThisWeek: number;
  enrolledCourses: { courseCode: string; courseName: string; instructor?: string }[];
  documentCount: number;
  lastUploadAt: string | null;
  recentEvents: { title: string; type: string; date: string; description: string }[];
}

export async function getAllStudentSummaries(): Promise<StudentSummary[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) throw new Error('Supabase is not configured.');

  // 1. All demo students — primary source, always all 10
  const { data: demoStudents, error: demoError } = await supabase
    .from('demo_students')
    .select('student_id, name, program, year, gpa, attendance_rate, financial_stress_level, wellness_check_score, part_time_work_hours, commute_minutes')
    .order('student_id', { ascending: true });

  if (demoError) throw new Error(demoError.message);
  if (!demoStudents || demoStudents.length === 0) return [];

  // 2. App users keyed by student_id
  const { data: users } = await supabase
    .from('users')
    .select('id, student_id, email')
    .neq('role', 'admin');
  const userByStudentId: Record<string, { id: string; email: string | null }> = {};
  (users || []).forEach(u => { if (u.student_id) userByStudentId[u.student_id] = { id: u.id, email: u.email }; });

  const today = new Date().toISOString().split('T')[0];
  const in7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // 3. Bulk fetch live data
  const { data: allEvents } = await supabase
    .from('approved_events')
    .select('id, user_id, title, type, date, description')
    .order('date', { ascending: true });

  const { data: allCourses } = await supabase
    .from('courses')
    .select('user_id, course_code, course_name, instructor');

  const { data: allDocs } = await supabase
    .from('documents')
    .select('user_id, uploaded_at')
    .order('uploaded_at', { ascending: false });

  return demoStudents.map(demo => {
    const user = userByStudentId[demo.student_id] ?? null;
    const userId = user?.id ?? null;

    const events = userId ? (allEvents || []).filter(e => e.user_id === userId) : [];
    const courses = userId ? (allCourses || []).filter(c => c.user_id === userId) : [];
    const docs   = userId ? (allDocs   || []).filter(d => d.user_id === userId) : [];

    return {
      id: userId ?? demo.student_id,
      studentId: demo.student_id,
      name: demo.name,
      program: demo.program,
      year: Number(demo.year),
      gpa: Number(demo.gpa),
      attendanceRate: Number(demo.attendance_rate),
      financialStressLevel: Number(demo.financial_stress_level),
      wellnessCheckScore: Number(demo.wellness_check_score),
      partTimeWorkHours: Number(demo.part_time_work_hours),
      commuteMinutes: Number(demo.commute_minutes),
      hasAccount: !!user,
      email: user?.email ?? null,
      totalEvents: events.length,
      assignmentCount: events.filter(e => e.type === 'assignment').length,
      examCount: events.filter(e => e.type === 'exam').length,
      overdueCount: events.filter(e => e.date < today).length,
      upcomingThisWeek: events.filter(e => e.date >= today && e.date <= in7Days).length,
      enrolledCourses: courses.map(c => ({
        courseCode: c.course_code,
        courseName: c.course_name,
        instructor: c.instructor,
      })),
      documentCount: docs.length,
      lastUploadAt: docs.length > 0 ? docs[0].uploaded_at : null,
      recentEvents: events.slice(0, 20).map(e => ({
        title: e.title,
        type: e.type,
        date: e.date,
        description: e.description || '',
      })),
    };
  });
}
