/**
 * Courses database operations
 * Per-student enrolled course records
 */

import { supabase, getSupabaseStatus } from '@/lib/supabase';
import { Course } from '@/types';

function mapDbCourse(row: Record<string, unknown>): Course {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    courseCode: row.course_code as string,
    courseName: row.course_name as string,
    instructor: row.instructor as string | undefined,
    credits: row.credits as number | undefined,
    schedule: row.schedule as string | undefined,
    room: row.room as string | undefined,
    color: (row.color as string) || '#3B82F6',
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getCourses(userId: string): Promise<Course[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map(mapDbCourse);
}

export async function addCourse(
  userId: string,
  course: Omit<Course, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<Course> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('courses')
    .insert([{
      user_id: userId,
      course_code: course.courseCode,
      course_name: course.courseName,
      instructor: course.instructor || null,
      credits: course.credits || null,
      schedule: course.schedule || null,
      room: course.room || null,
      color: course.color || '#3B82F6',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapDbCourse(data);
}

export async function updateCourse(
  id: string,
  updates: Partial<Omit<Course, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
): Promise<Course> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase
    .from('courses')
    .update({
      ...(updates.courseCode !== undefined && { course_code: updates.courseCode }),
      ...(updates.courseName !== undefined && { course_name: updates.courseName }),
      ...(updates.instructor !== undefined && { instructor: updates.instructor }),
      ...(updates.credits !== undefined && { credits: updates.credits }),
      ...(updates.schedule !== undefined && { schedule: updates.schedule }),
      ...(updates.room !== undefined && { room: updates.room }),
      ...(updates.color !== undefined && { color: updates.color }),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapDbCourse(data);
}

export async function deleteCourse(id: string): Promise<void> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) throw new Error('Supabase is not configured.');

  const { error } = await supabase.from('courses').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
