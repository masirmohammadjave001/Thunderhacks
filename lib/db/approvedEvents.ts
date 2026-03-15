/**
 * Approved Events database operations
 * Events that have been reviewed and approved by the user
 */

import { supabase, getSupabaseStatus } from '@/lib/supabase';
import { ApprovedEvent } from '@/types';

/**
 * Save an approved event to the database
 * CRITICAL: Will throw error if Supabase not configured
 */
export async function saveApprovedEvent(
  userId: string,
  documentId: string,
  event: Omit<ApprovedEvent, 'id' | 'userId' | 'documentId' | 'createdAt' | 'updatedAt'>
): Promise<ApprovedEvent> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured. Cannot save events.');
  }

  const { data, error } = await supabase
    .from('approved_events')
    .insert([
      {
        user_id: userId,
        document_id: documentId,
        title: event.title,
        type: event.type,
        date: event.date,
        time: event.time,
        description: event.description,
        confidence: event.confidence,
        source_snippet: event.sourceSnippet,
        source_document: event.sourceDocument,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save approved event: ${error.message}`);
  }

  return mapDbApprovedEvent(data);
}

/**
 * Get all approved events for a user
 */
export async function getUserApprovedEvents(userId: string): Promise<ApprovedEvent[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('approved_events')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch approved events: ${error.message}`);
  }

  return data.map(mapDbApprovedEvent);
}

/**
 * Get upcoming approved events for a user (next 365 days)
 */
export async function getUpcomingApprovedEvents(userId: string): Promise<ApprovedEvent[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('approved_events')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch upcoming events: ${error.message}`);
  }

  return data.map(mapDbApprovedEvent);
}

/**
 * Update an approved event
 */
export async function updateApprovedEvent(
  eventId: string,
  updates: Partial<Omit<ApprovedEvent, 'id' | 'userId' | 'documentId' | 'createdAt'>>
): Promise<ApprovedEvent> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const updateData: any = {
    updated_at: new Date().toISOString(),
  };

  if (updates.title) updateData.title = updates.title;
  if (updates.type) updateData.type = updates.type;
  if (updates.date) updateData.date = updates.date;
  if (updates.time !== undefined) updateData.time = updates.time;
  if (updates.description) updateData.description = updates.description;
  if (updates.confidence !== undefined) updateData.confidence = updates.confidence;

  const { data, error } = await supabase
    .from('approved_events')
    .update(updateData)
    .eq('id', eventId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update event: ${error.message}`);
  }

  return mapDbApprovedEvent(data);
}

/**
 * Delete an approved event
 */
export async function deleteApprovedEvent(eventId: string): Promise<void> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase
    .from('approved_events')
    .delete()
    .eq('id', eventId);

  if (error) {
    throw new Error(`Failed to delete event: ${error.message}`);
  }
}

/**
 * Get approved events by type for a user
 */
export async function getApprovedEventsByType(userId: string, type: string): Promise<ApprovedEvent[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('approved_events')
    .select('*')
    .eq('user_id', userId)
    .eq('type', type)
    .order('date', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch events by type: ${error.message}`);
  }

  return data.map(mapDbApprovedEvent);
}

/**
 * Get events for a specific document
 */
export async function getDocumentApprovedEvents(documentId: string): Promise<ApprovedEvent[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('approved_events')
    .select('*')
    .eq('document_id', documentId)
    .order('date', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch document events: ${error.message}`);
  }

  return data.map(mapDbApprovedEvent);
}

/**
 * Delete all approved events for a user (dashboard reset)
 */
export async function deleteAllUserEvents(userId: string): Promise<void> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) throw new Error('Supabase is not configured.');

  const { error } = await supabase
    .from('approved_events')
    .delete()
    .eq('user_id', userId);

  if (error) throw new Error(`Failed to delete events: ${error.message}`);
}

// Helper to map database approved_events to ApprovedEvent type
function mapDbApprovedEvent(data: any): ApprovedEvent {
  return {
    id: data.id,
    userId: data.user_id,
    documentId: data.document_id,
    title: data.title,
    type: data.type,
    date: data.date,
    time: data.time,
    description: data.description,
    confidence: data.confidence,
    sourceSnippet: data.source_snippet,
    sourceDocument: data.source_document,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
