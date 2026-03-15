/**
 * Risk Calculation Engine for CampusIQ
 * 
 * CRITICAL: All risk calculations are based on REAL approved event data from the database.
 * No hardcoded factors or mock data. If student has no events, risk defaults to 'low'.
 */

import { ApprovedEvent, RiskLevel } from '@/types';
import { daysUntil } from './dateUtils';

export interface RiskCalculation {
  overallRisk: RiskLevel;
  academicRisk: RiskLevel;
  financialRisk: RiskLevel;
  wellnessRisk: RiskLevel;
  riskFactors: string[];
  recommendedActions: string[];
}

/**
 * Calculate student risk profile based on approved events
 * ONLY uses real event data - no mock data or hardcoded defaults
 */
export function calculateRiskProfile(events: ApprovedEvent[]): RiskCalculation {
  if (events.length === 0) {
    // No events = not enough data to assess risk
    return {
      overallRisk: 'low',
      academicRisk: 'low',
      financialRisk: 'low',
      wellnessRisk: 'low',
      riskFactors: ['Insufficient data: no events recorded'],
      recommendedActions: ['Upload academic documents to get personalized insights'],
    };
  }

  const now = new Date();
  const twoWeeksMs = 14 * 24 * 60 * 60 * 1000;
  const fourWeeksMs = 28 * 24 * 60 * 60 * 1000;

  // Filter events by type and time window
  const upcomingEvents = events.filter(e => daysUntil(e.date) >= 0);
  const twoWeekEvents = events.filter(e => {
    const daysAway = daysUntil(e.date);
    return daysAway >= 0 && daysAway <= 14;
  });
  const fourWeekEvents = events.filter(e => {
    const daysAway = daysUntil(e.date);
    return daysAway >= 0 && daysAway <= 28;
  });

  // Count by event type
  const academicEvents = upcomingEvents.filter(e => ['assignment', 'exam', 'class'].includes(e.type));
  const workEvents = upcomingEvents.filter(e => ['work_shift'].includes(e.type));
  const financialEvents = upcomingEvents.filter(e => ['scholarship', 'tuition', 'financial'].includes(e.type));

  // Calculate risks based on real data
  const academicRisk = calculateAcademicRisk(academicEvents, twoWeekEvents);
  const financialRisk = calculateFinancialRisk(financialEvents);
  const wellnessRisk = calculateWellnessRisk(workEvents, upcomingEvents, twoWeekEvents);

  // Combine for overall risk
  const overallRisk = combineRisks([academicRisk, financialRisk, wellnessRisk]);

  // Generate risk factors based on actual data
  const riskFactors = generateRiskFactors(
    academicEvents,
    workEvents,
    financialEvents,
    twoWeekEvents,
    fourWeekEvents
  );

  // Generate recommended actions based on identified risks
  const recommendedActions = generateActions(academicRisk, financialRisk, wellnessRisk, riskFactors);

  return {
    overallRisk,
    academicRisk,
    financialRisk,
    wellnessRisk,
    riskFactors,
    recommendedActions,
  };
}

/**
 * Calculate academic risk based on exams, assignments, and classes
 */
function calculateAcademicRisk(academicEvents: ApprovedEvent[], twoWeekEvents: ApprovedEvent[]): RiskLevel {
  const assignmentCount = academicEvents.filter(e => e.type === 'assignment').length;
  const examCount = academicEvents.filter(e => e.type === 'exam').length;
  const twoWeekDeadlines = twoWeekEvents.filter(e => ['assignment', 'exam'].includes(e.type)).length;

  // Scoring: multiple exams/assignments in short window = high risk
  const score =
    examCount * 20 +      // Exams weighted heavily
    assignmentCount * 10 +
    twoWeekDeadlines * 15; // Bunching matters

  if (score >= 60) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

/**
 * Calculate financial risk based on deadline types
 */
function calculateFinancialRisk(financialEvents: ApprovedEvent[]): RiskLevel {
  const tuitionDeadlines = financialEvents.filter(e => e.type === 'tuition').length;
  const scholarshipDeadlines = financialEvents.filter(e => e.type === 'scholarship').length;

  if (tuitionDeadlines >= 2 || scholarshipDeadlines >= 3) return 'high';
  if (tuitionDeadlines >= 1 || scholarshipDeadlines >= 1) return 'medium';
  return 'low';
}

/**
 * Calculate wellness risk based on workload distribution
 */
function calculateWellnessRisk(workEvents: ApprovedEvent[], allEvents: ApprovedEvent[], twoWeekEvents: ApprovedEvent[]): RiskLevel {
  const workHours = workEvents.length;
  const totalEventsInWindow = twoWeekEvents.length;

  // High concentration of events + work = wellness risk
  const score = workHours * 5 + totalEventsInWindow * 8;

  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}

/**
 * Combine sub-risks into overall risk
 */
function combineRisks(risks: RiskLevel[]): RiskLevel {
  const highCount = risks.filter(r => r === 'high').length;
  const mediumCount = risks.filter(r => r === 'medium').length;

  if (highCount >= 2) return 'high';
  if (highCount >= 1 || mediumCount >= 2) return 'medium';
  return 'low';
}

/**
 * Generate specific risk factors based on actual data
 */
function generateRiskFactors(
  academicEvents: ApprovedEvent[],
  workEvents: ApprovedEvent[],
  financialEvents: ApprovedEvent[],
  twoWeekEvents: ApprovedEvent[],
  fourWeekEvents: ApprovedEvent[]
): string[] {
  const factors: string[] = [];

  // Academic factors based on real data
  const exams = academicEvents.filter(e => e.type === 'exam');
  const assignments = academicEvents.filter(e => e.type === 'assignment');
  if (exams.length >= 2) {
    factors.push(`${exams.length} exams scheduled`);
  }
  if (assignments.length >= 3) {
    factors.push(`${assignments.length} assignments due`);
  }

  // Bunching factors
  if (twoWeekEvents.length >= 5) {
    factors.push(`${twoWeekEvents.length} events in next two weeks`);
  }
  if (fourWeekEvents.length >= 10) {
    factors.push(`Heavy workload in next month`);
  }

  // Financial factors based on real data
  if (financialEvents.length > 0) {
    factors.push(`${financialEvents.length} financial deadline(s) upcoming`);
  }

  // Work-life balance factors
  if (workEvents.length >= 3) {
    factors.push(`${workEvents.length} work shifts scheduled`);
  }
  if (workEvents.length > 0 && academicEvents.length > 0) {
    factors.push('Balancing work and academics');
  }

  return factors.length > 0 ? factors : ['No significant risk factors identified'];
}

/**
 * Generate recommended actions based on identified risks
 */
function generateActions(
  academicRisk: RiskLevel,
  financialRisk: RiskLevel,
  wellnessRisk: RiskLevel,
  riskFactors: string[]
): string[] {
  const actions: string[] = [];

  if (academicRisk === 'high') {
    if (riskFactors.some(f => f.includes('exams'))) {
      actions.push('Start studying for upcoming exams early');
    }
    if (riskFactors.some(f => f.includes('assignments'))) {
      actions.push('Break assignments into smaller milestones');
    }
  }

  if (riskFactors.some(f => f.includes('next two weeks'))) {
    actions.push('Prioritize high-confidence assignments and exams');
  }

  if (financialRisk === 'high' || financialRisk === 'medium') {
    actions.push('Review financial deadlines and required documents');
  }

  if (wellnessRisk === 'high' || wellnessRisk === 'medium') {
    if (riskFactors.some(f => f.includes('Balancing work'))) {
      actions.push('Consider reducing work hours or extensions during heavy academic load');
    }
  }

  if (actions.length === 0) {
    actions.push('Continue monitoring your calendar and upcoming deadlines');
  }

  return actions;
}

/**
 * Get risk color for UI display
 */
export function getRiskColor(risk: RiskLevel): string {
  switch (risk) {
    case 'high':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'medium':
      return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    case 'low':
      return 'text-green-700 bg-green-50 border-green-200';
  }
}

/**
 * Get risk badge label
 */
export function getRiskLabel(risk: RiskLevel): string {
  switch (risk) {
    case 'high':
      return 'High Risk';
    case 'medium':
      return 'Medium Risk';
    case 'low':
      return 'Low Risk';
  }
}
