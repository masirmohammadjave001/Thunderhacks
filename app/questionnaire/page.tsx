'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, Loader, CheckCircle, FileText } from 'lucide-react';
import { getSupabaseStatus } from '@/lib/supabase';
import { getUserDocuments } from '@/lib/db/documents';
import { generateQuestionnaireAnswers } from '@/lib/ai/insights';
import { saveQuestionnaireAnswer } from '@/lib/db/questionnaireAnswers';
import Link from 'next/link';

const DEMO_USER_ID = '550e8400-e29b-41d4-a716-446655440000';

const SAMPLE_QUESTIONNAIRE = {
  id: 'scholarship_eligibility',
  title: 'Scholarship Eligibility Assessment',
  description: 'AI-powered questionnaire to determine scholarship eligibility based on your documents',
  questions: [
    'What is the student\'s expected family contribution (EFC) or Expected Family Contribution (EFC)?',
    'Is the student enrolled full-time in an accredited degree or certificate program?',
    'What is the student\'s current cumulative GPA?',
    'Has the student completed the FAFSA (Free Application for Federal Student Aid)?',
  ],
};

interface Answer {
  question: string;
  answer: string;
  evidence: string;
  sourceDocument: string;
  confidence: number;
}

export default function QuestionnairePage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [approvalStatus, setApprovalStatus] = useState<{ [key: number]: 'approve' | 'reject' | 'pending' }>({});

  const supabaseStatus = getSupabaseStatus();

  useEffect(() => {
    async function loadDocuments() {
      setLoading(true);
      setError(null);

      try {
        if (!supabaseStatus.isConfigured) {
          setError('Supabase is not configured. Cannot load documents.');
          setLoading(false);
          return;
        }

        const docs = await getUserDocuments(DEMO_USER_ID);
        setDocuments(docs);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load documents';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadDocuments();
  }, [supabaseStatus.isConfigured]);

  const handleGenerateAnswers = async () => {
    if (documents.length === 0) {
      setError('Please upload documents first to generate answers');
      return;
    }

    setExtracting(true);
    setError(null);

    try {
      // Build document text map
      const documentTexts: { [key: string]: string } = {};
      documents.forEach(doc => {
        documentTexts[doc.filename] = doc.content;
      });

      // Generate answers
      const generatedAnswers = await generateQuestionnaireAnswers(
        SAMPLE_QUESTIONNAIRE.questions,
        documentTexts
      );

      setAnswers(generatedAnswers);
      setApprovalStatus(Object.fromEntries(generatedAnswers.map((_, i) => [i, 'pending'])));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate answers';
      setError(message);
    } finally {
      setExtracting(false);
    }
  };

  const handleApprove = async (index: number) => {
    setApprovalStatus(prev => ({ ...prev, [index]: 'approve' }));
    
    try {
      await saveQuestionnaireAnswer(
        DEMO_USER_ID,
        SAMPLE_QUESTIONNAIRE.id,
        `question_${index}`,
        {
          question: answers[index].question,
          answer: answers[index].answer,
          confidence: answers[index].confidence,
          evidenceSnippet: answers[index].evidence,
          sourceDocument: answers[index].sourceDocument,
          status: 'approved',
        }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save answer';
      setError(message);
      setApprovalStatus(prev => ({ ...prev, [index]: 'pending' }));
    }
  };

  const handleReject = (index: number) => {
    setApprovalStatus(prev => ({ ...prev, [index]: 'reject' }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Questionnaire Demo</h1>
        <p className="text-gray-600">
          Shield Identity-style structured questionnaire. Upload documents, and AI will answer eligibility questions with evidence from your papers.
        </p>
      </div>

      {/* Questionnaire Info */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-8">
        <h2 className="font-bold text-purple-900 mb-2">{SAMPLE_QUESTIONNAIRE.title}</h2>
        <p className="text-purple-800 text-sm">{SAMPLE_QUESTIONNAIRE.description}</p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <div>
            <h3 className="font-medium text-red-900">Error</h3>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Documents Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Uploaded Documents</h2>
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader className="animate-spin" size={24} />
          </div>
        ) : documents.length === 0 ? (
          <div className="bg-gray-50 rounded p-6 text-center">
            <FileText className="mx-auto mb-3 text-gray-400" size={32} />
            <p className="text-gray-600 mb-4">No documents uploaded yet</p>
            <Link href="/dashboard/upload" className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Upload Documents
            </Link>
          </div>
        ) : (
          <div>
            <div className="space-y-2 mb-6">
              {documents.map(doc => (
                <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded border border-gray-200">
                  <FileText size={20} className="text-blue-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{doc.filename}</p>
                    <p className="text-xs text-gray-600">{doc.file_type?.toUpperCase() ?? 'UNKNOWN'}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={handleGenerateAnswers}
              disabled={extracting}
              className="w-full px-4 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {extracting && <Loader size={20} className="animate-spin" />}
              {extracting ? 'Analyzing Documents...' : 'Generate AI Answers'}
            </button>
          </div>
        )}
      </div>

      {/* Questions & Answers */}
      {answers.length > 0 && (
        <div className="space-y-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900">AI-Generated Answers</h2>
          
          {answers.map((answer, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-600">
              <div className="mb-4">
                <p className="font-semibold text-gray-900 mb-3">{index + 1}. {answer.question}</p>
                
                {/* Answer */}
                <div className="mb-4 p-4 bg-purple-50 rounded border border-purple-200">
                  <p className="text-sm font-medium text-purple-900 mb-1">AI Answer:</p>
                  <p className="text-purple-800">{answer.answer}</p>
                </div>

                {/* Evidence */}
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">Supporting Evidence:</p>
                  <p className="text-sm text-gray-600 italic p-3 bg-gray-50 rounded border border-gray-200">
                    "{answer.evidence}"
                  </p>
                  <p className="text-xs text-gray-600 mt-2">From: <span className="font-medium">{answer.sourceDocument}</span></p>
                </div>

                {/* Confidence */}
                <div className="mb-4 flex items-center gap-2">
                  <p className="text-sm font-medium text-gray-700">Confidence:</p>
                  <div className="flex-1 max-w-xs bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${answer.confidence >= 80 ? 'bg-green-600' : answer.confidence >= 60 ? 'bg-yellow-600' : 'bg-red-600'}`}
                      style={{ width: `${answer.confidence}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{answer.confidence}%</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => handleApprove(index)}
                  disabled={approvalStatus[index] !== 'pending'}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                    approvalStatus[index] === 'approve'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-green-50 hover:text-green-700'
                  }`}
                >
                  <CheckCircle size={16} />
                  Approve
                </button>
                <button
                  onClick={() => handleReject(index)}
                  disabled={approvalStatus[index] !== 'pending'}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                    approvalStatus[index] === 'reject'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-700'
                  }`}
                >
                  Needs Changes
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Navigation */}
      {answers.length === 0 && (
        <div className="flex gap-4">
          <Link href="/dashboard" className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Back to Dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
