/**
 * Document database operations
 * All operations require Supabase to be configured
 * Components must handle errors and display appropriate UI messages
 */

import { supabase, getSupabaseStatus } from '@/lib/supabase';
import { Document } from '@/types';

/**
 * Upload a new document to the database
 * CRITICAL: Will throw error if Supabase not configured
 */
export async function uploadDocument(
  userId: string,
  filename: string,
  content: string,
  fileType: 'pdf' | 'text' | 'pasted'
): Promise<Document> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured. Cannot upload documents.');
  }

  // Sanitize content: remove control characters and problematic Unicode
  const sanitizedContent = content
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ') // Remove control characters
    .replace(/[\u0080-\u009F]/g, ' ') // Remove C1 control characters
    .replace(/\\/g, '\\\\') // Escape backslashes
    .replace(/"/g, '\\"') // Escape quotes
    .trim();

  if (!sanitizedContent) {
    throw new Error('Document content is empty or contains only control characters.');
  }

  try {
    const { data, error } = await supabase
      .from('documents')
      .insert([
        {
          user_id: userId,
          filename,
          file_type: fileType,
          content: sanitizedContent,
          uploaded_at: new Date().toISOString(),
          status: 'uploaded',
        },
      ])
      .select()
      .single();

    if (error) {
      throw new Error(`Supabase error: ${error.message}`);
    }

    return {
      id: data.id,
      userId: data.user_id,
      filename: data.filename,
      fileType: data.file_type,
      content: data.content,
      uploadedAt: data.uploaded_at,
      status: data.status,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to upload document: ${message}`);
  }
}

/**
 * Get all documents for a user
 */
export async function getUserDocuments(userId: string): Promise<Document[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('user_id', userId)
    .order('uploaded_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch documents: ${error.message}`);
  }

  return data.map(doc => ({
    id: doc.id,
    userId: doc.user_id,
    filename: doc.filename,
    fileType: doc.file_type,
    content: doc.content,
    uploadedAt: doc.uploaded_at,
    processedAt: doc.processed_at,
    status: doc.status,
    errorMessage: doc.error_message,
  }));
}

/**
 * Get a single document by ID
 */
export async function getDocument(documentId: string): Promise<Document> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .single();

  if (error) {
    throw new Error(`Failed to fetch document: ${error.message}`);
  }

  return {
    id: data.id,
    userId: data.user_id,
    filename: data.filename,
    fileType: data.file_type,
    content: data.content,
    uploadedAt: data.uploaded_at,
    processedAt: data.processed_at,
    status: data.status,
    errorMessage: data.error_message,
  };
}

/**
 * Update document processing status
 */
export async function updateDocumentStatus(
  documentId: string,
  status: 'uploaded' | 'processing' | 'processed' | 'error',
  errorMessage?: string
): Promise<void> {
  const status_check = getSupabaseStatus();
  if (!status_check.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase
    .from('documents')
    .update({
      status,
      error_message: errorMessage || null,
      processed_at: status === 'processed' ? new Date().toISOString() : null,
    })
    .eq('id', documentId);

  if (error) {
    throw new Error(`Failed to update document: ${error.message}`);
  }
}

/**
 * Delete a document
 */
export async function deleteDocument(documentId: string): Promise<void> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', documentId);

  if (error) {
    throw new Error(`Failed to delete document: ${error.message}`);
  }
}
