/**
 * Student Risk Profiles database operations
 */

import { supabase, getSupabaseStatus } from '@/lib/supabase';
import { StudentRiskProfile } from '@/types';

/**
 * Save or update a student's risk profile
 */
export async function saveRiskProfile(
  userId: string,
  profile: Omit<StudentRiskProfile, 'id' | 'userId' | 'updatedAt'>
): Promise<StudentRiskProfile> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured. Cannot save risk profile.');
  }

  const { data: existing } = await supabase
    .from('student_risk_profiles')
    .select('id')
    .eq('user_id', userId)
    .single();

  const riskData = {
    user_id: userId,
    overall_risk: profile.overallRisk,
    academic_risk: profile.academicRisk,
    financial_risk: profile.financialRisk,
    wellness_risk: profile.wellnessRisk,
    risk_factors: profile.riskFactors,
    recommended_actions: profile.recommendedActions,
    calculated_at: profile.calculatedAt,
    updated_at: new Date().toISOString(),
  };

  let result;
  if (existing) {
    // Update
    result = await supabase
      .from('student_risk_profiles')
      .update(riskData)
      .eq('user_id', userId)
      .select()
      .single();
  } else {
    // Insert
    result = await supabase
      .from('student_risk_profiles')
      .insert([riskData])
      .select()
      .single();
  }

  if (result.error) {
    throw new Error(`Failed to save risk profile: ${result.error.message}`);
  }

  return mapDbRiskProfile(result.data);
}

/**
 * Get a student's current risk profile
 */
export async function getRiskProfile(userId: string): Promise<StudentRiskProfile | null> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('student_risk_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    // PGRST116 is "no rows returned"
    throw new Error(`Failed to fetch risk profile: ${error.message}`);
  }

  return data ? mapDbRiskProfile(data) : null;
}

/**
 * Get all students at high risk (for admin dashboard)
 */
export async function getHighRiskStudents(limit: number = 10): Promise<StudentRiskProfile[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('student_risk_profiles')
    .select('*')
    .eq('overall_risk', 'high')
    .order('updated_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch high risk students: ${error.message}`);
  }

  return data.map(mapDbRiskProfile);
}

/**
 * Get risk profile statistics for admin dashboard
 */
export async function getRiskStatistics(): Promise<{
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  totalStudents: number;
}> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('student_risk_profiles')
    .select('overall_risk, count', { count: 'exact', head: false });

  if (error) {
    throw new Error(`Failed to fetch risk statistics: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return {
      highRiskCount: 0,
      mediumRiskCount: 0,
      lowRiskCount: 0,
      totalStudents: 0,
    };
  }

  let highRiskCount = 0;
  let mediumRiskCount = 0;
  let lowRiskCount = 0;

  data.forEach((profile: any) => {
    if (profile.overall_risk === 'high') highRiskCount++;
    else if (profile.overall_risk === 'medium') mediumRiskCount++;
    else if (profile.overall_risk === 'low') lowRiskCount++;
  });

  return {
    highRiskCount,
    mediumRiskCount,
    lowRiskCount,
    totalStudents: data.length,
  };
}

/**
 * Get students by risk level (for admin dashboard filtering)
 */
export async function getStudentsByRiskLevel(
  riskLevel: 'high' | 'medium' | 'low',
  limit: number = 20
): Promise<(StudentRiskProfile & { userId: string })[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('student_risk_profiles')
    .select('*')
    .eq('overall_risk', riskLevel)
    .order('updated_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch students by risk level: ${error.message}`);
  }

  return data.map(d => ({
    ...mapDbRiskProfile(d),
    userId: d.user_id,
  }));
}

// Helper to map database student_risk_profiles to StudentRiskProfile type
function mapDbRiskProfile(data: any): StudentRiskProfile {
  return {
    id: data.id,
    userId: data.user_id,
    overallRisk: data.overall_risk,
    academicRisk: data.academic_risk,
    financialRisk: data.financial_risk,
    wellnessRisk: data.wellness_risk,
    riskFactors: data.risk_factors || [],
    recommendedActions: data.recommended_actions || [],
    calculatedAt: data.calculated_at,
    updatedAt: data.updated_at,
  };
}
