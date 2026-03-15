/**
 * Questionnaire Answers database operations
 */

import { supabase, getSupabaseStatus } from '@/lib/supabase';
import { QuestionnaireAnswer, ApprovalStatus } from '@/types';

/**
 * Save a questionnaire answer
 */
export async function saveQuestionnaireAnswer(
  userId: string,
  questionnaireId: string,
  questionId: string,
  answer: Omit<QuestionnaireAnswer, 'id' | 'userId' | 'questionnaireId' | 'questionId' | 'createdAt' | 'updatedAt'>
): Promise<QuestionnaireAnswer> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured. Cannot save questionnaire answers.');
  }

  const { data, error } = await supabase
    .from('questionnaire_answers')
    .insert([
      {
        user_id: userId,
        questionnaire_id: questionnaireId,
        question_id: questionId,
        question: answer.question,
        answer: answer.answer,
        confidence: answer.confidence,
        evidence_snippet: answer.evidenceSnippet,
        source_document: answer.sourceDocument,
        status: answer.status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save questionnaire answer: ${error.message}`);
  }

  return mapDbQuestionnaireAnswer(data);
}

/**
 * Get all questionnaire answers for a questionnaire
 */
export async function getQuestionnaireAnswers(
  userId: string,
  questionnaireId: string
): Promise<QuestionnaireAnswer[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('questionnaire_answers')
    .select('*')
    .eq('user_id', userId)
    .eq('questionnaire_id', questionnaireId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch questionnaire answers: ${error.message}`);
  }

  return data.map(mapDbQuestionnaireAnswer);
}

/**
 * Update a questionnaire answer status (approve/reject)
 */
export async function updateQuestionnaireAnswerStatus(
  answerId: string,
  status: ApprovalStatus
): Promise<QuestionnaireAnswer> {
  const status_check = getSupabaseStatus();
  if (!status_check.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('questionnaire_answers')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', answerId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update answer status: ${error.message}`);
  }

  return mapDbQuestionnaireAnswer(data);
}

/**
 * Get answers for a specific question across all questionnaires
 */
export async function getAnswersForQuestion(
  userId: string,
  questionId: string
): Promise<QuestionnaireAnswer[]> {
  const status = getSupabaseStatus();
  if (!status.isConfigured) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('questionnaire_answers')
    .select('*')
    .eq('user_id', userId)
    .eq('question_id', questionId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch question answers: ${error.message}`);
  }

  return data.map(mapDbQuestionnaireAnswer);
}

// Helper to map database questionnaire_answers to QuestionnaireAnswer type
function mapDbQuestionnaireAnswer(data: any): QuestionnaireAnswer {
  return {
    id: data.id,
    userId: data.user_id,
    questionnaireId: data.questionnaire_id,
    questionId: data.question_id,
    question: data.question,
    answer: data.answer,
    confidence: data.confidence,
    evidenceSnippet: data.evidence_snippet,
    sourceDocument: data.source_document,
    status: data.status,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
