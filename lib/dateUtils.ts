/**
 * Date utility functions for CampusIQ
 */

import { differenceInDays, parseISO, format, isSameDay } from 'date-fns';

export function daysUntil(dateStr: string): number {
  try {
    const date = parseISO(dateStr);
    return differenceInDays(date, new Date());
  } catch {
    return -1; // Invalid date
  }
}

export function isToday(dateStr: string): boolean {
  try {
    const date = parseISO(dateStr);
    return isSameDay(date, new Date());
  } catch {
    return false;
  }
}

export function isSoon(dateStr: string, days: number = 7): boolean {
  const daysAway = daysUntil(dateStr);
  return daysAway >= 0 && daysAway <= days;
}

export function isPast(dateStr: string): boolean {
  return daysUntil(dateStr) < 0;
}

export function formatDateLong(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'MMMM d, yyyy');
  } catch {
    return 'Invalid date';
  }
}

export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'MMM d');
  } catch {
    return 'Invalid date';
  }
}

export function formatDateTime(dateStr: string, timeStr?: string): string {
  try {
    let result = format(parseISO(dateStr), 'MMM d, yyyy');
    if (timeStr) {
      result += ` at ${timeStr}`;
    }
    return result;
  } catch {
    return 'Invalid date';
  }
}

export function getDayOfWeek(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'EEEE');
  } catch {
    return 'Unknown day';
  }
}
