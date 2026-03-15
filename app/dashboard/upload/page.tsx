'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, Upload, Loader, CheckCircle } from 'lucide-react';
import mammoth from 'mammoth';
import { getSupabaseStatus } from '@/lib/supabase';
import { uploadDocument } from '@/lib/db/documents';
import { extractEvents } from '@/lib/ai/extractEvents';
import { extractCourses } from '@/lib/ai/extractCourses';
import { saveApprovedEvent } from '@/lib/db/approvedEvents';
import { addCourse, getCourses } from '@/lib/db/courses';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import Link from 'next/link';

let pdfjsLib: any = null;

export default function UploadPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    setUserId(localStorage.getItem('userId'));
  }, []);
  const [documentContent, setDocumentContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [extractedEventsCount, setExtractedEventsCount] = useState(0);
  const [approvedEventsCount, setApprovedEventsCount] = useState(0);
  const [detectedCoursesCount, setDetectedCoursesCount] = useState(0);

  // Load pdfjs-dist on client side
  useEffect(() => {
    const loadPdfJs = async () => {
      if (typeof window !== 'undefined') {
        try {
          const pdfjs = await import('pdfjs-dist');
          pdfjsLib = pdfjs.default || pdfjs;
          pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
          console.log('✅ PDFjs loaded successfully');
        } catch (err) {
          console.error('Failed to load PDFjs:', err);
        }
      }
    };
    loadPdfJs();
  }, []);

  const supabaseStatus = getSupabaseStatus();

  // Helper function to extract text from PDF
  const extractPdfText = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    try {
      if (!pdfjsLib) {
        throw new Error('PDF library not loaded yet. Please try again.');
      }

      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';

      for (let i = 0; i < pdf.numPages; i++) {
        const page = await pdf.getPage(i + 1);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n';
      }

      return fullText;
    } catch (err) {
      console.error('PDF extraction error:', err);
      throw new Error('Failed to extract text from PDF');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setError(null);

    try {
      const fileName = file.name.toLowerCase();
      const arrayBuffer = await file.arrayBuffer();
      let text = '';

      console.log('📂 Processing file:', fileName);

      // Handle .docx/.doc files with mammoth
      if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
        console.log('🔄 Detected: Word document');
        const mammothResult = await mammoth.extractRawText({ arrayBuffer });
        text = mammothResult.value;
      }
      // Handle .pdf files with pdfjs
      else if (fileName.endsWith('.pdf')) {
        console.log('🔄 Detected: PDF document');
        text = await extractPdfText(arrayBuffer);
      }
      // Handle .txt files (or any other text-like format)
      else {
        console.log('🔄 Detected: Text file (reading as plaintext)');
        const decoder = new TextDecoder('utf-8', { fatal: false });
        text = decoder.decode(arrayBuffer);
      }

      console.log('🔍 Raw text extracted:', text.substring(0, 200));
      console.log('📝 Text length:', text.length);

      if (!text || text.trim().length === 0) {
        setError('❌ No text found in the document. The file may be empty or corrupted.');
        return;
      }

      // Sanitize: remove problematic Unicode and control characters
      text = text
        .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')
        .replace(/[\u0080-\u009F]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      console.log('🧹 After sanitization:', text.substring(0, 200));

      // Limit file size to prevent payload issues (increased to capture full documents)
      const limited = text.substring(0, 50000);
      setDocumentContent(limited);
      console.log('✅ Document content set, ready for submission');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to process file';
      setError(`❌ Error processing file: ${errorMsg}`);
      console.error('File processing error:', err);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted) {
      setDocumentContent(prev => prev + pasted);
      setFileName('pasted_content_' + new Date().getTime());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setExtractionError(null);
    setSuccess(false);

    try {
      // Check Supabase
      if (!supabaseStatus.isConfigured) {
        setError('Supabase is not configured. Cannot upload documents.');
        setLoading(false);
        return;
      }

      if (!documentContent.trim()) {
        setError('Please upload a file or paste content');
        setLoading(false);
        return;
      }

      if (!userId) {
        setError('Not logged in. Please log in again.');
        setLoading(false);
        return;
      }

      // Upload document
      const doc = await uploadDocument(
        userId,
        fileName || 'document_' + new Date().getTime(),
        documentContent,
        fileName.endsWith('.pdf') || fileName.includes('.pdf') ? 'pdf' : 'text'
      );

      // Try to extract events
      let extractedEvents: Awaited<ReturnType<typeof extractEvents>> = [];
      try {
        extractedEvents = await extractEvents(documentContent);
        setExtractedEventsCount(extractedEvents.length);
      } catch (aiError) {
        const message = aiError instanceof Error ? aiError.message : 'AI extraction failed';
        setExtractionError(`AI extraction failed: ${message}`);
      }

      // Save approved events — run separately so DB errors are clearly visible
      if (extractedEvents.length > 0) {
        let approvedCount = 0;
        const saveErrors: string[] = [];
        for (const event of extractedEvents.filter(e => e.confidence >= 50)) {
          try {
            await saveApprovedEvent(userId, doc.id, {
              title: event.title || 'Untitled Event',
              type: event.type,
              date: event.date,
              time: event.time ?? undefined,
              description: event.description || '',
              confidence: event.confidence,
              sourceSnippet: event.sourceSnippet || '',
              sourceDocument: event.sourceDocument || 'Uploaded Document',
            });
            approvedCount++;
          } catch (saveErr) {
            const msg = saveErr instanceof Error ? saveErr.message : String(saveErr);
            saveErrors.push(msg);
          }
        }
        setApprovedEventsCount(approvedCount);
        if (saveErrors.length > 0) {
          setError(`Failed to save ${saveErrors.length} event(s) to database: ${saveErrors[0]}`);
        }
      }

      // Auto-detect and create courses from document
      try {
        const detectedCourses = await extractCourses(documentContent);
        if (detectedCourses.length > 0) {
          // Load existing courses to avoid duplicates
          const existingCourses = await getCourses(userId);
          const existingCodes = new Set(
            existingCourses.map(c => c.courseCode.trim().toUpperCase())
          );

          let addedCount = 0;
          for (const course of detectedCourses) {
            const normalizedCode = course.courseCode.trim().toUpperCase();
            if (!existingCodes.has(normalizedCode)) {
              await addCourse(userId, {
                courseCode: course.courseCode.trim(),
                courseName: course.courseName.trim(),
                instructor: course.instructor,
                schedule: course.schedule,
                room: course.room,
                credits: course.credits,
                color: '#3B82F6',
              });
              existingCodes.add(normalizedCode);
              addedCount++;
            }
          }
          setDetectedCoursesCount(addedCount);
        }
      } catch (courseError) {
        // Non-fatal — log but don't block success
        console.error('Course extraction failed:', courseError);
      }

      setSuccess(true);
      setDocumentContent('');
      setFileName('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Documents</h1>
        <p className="text-gray-600">
          Upload syllabi, work schedules, financial aid letters, and more. Our AI will extract deadlines and events.
        </p>
      </div>

      {/* Upload Form */}
      <div className="bg-white rounded-lg shadow p-8 mb-8">
        <form onSubmit={handleSubmit}>
          {/* File Input Box */}
          <div className="mb-6">
            <label htmlFor="file-upload" className="block">
              <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-600 hover:bg-blue-50 transition-colors">
                <Upload className="mx-auto mb-4 text-blue-600" size={32} />
                <p className="font-medium text-gray-900 mb-1">Upload any document</p>
                <p className="text-sm text-gray-600">Word, PDF, Text, or any format - click to select or drag and drop</p>
                {fileName && (
                  <p className="text-sm text-green-600 mt-2 flex items-center justify-center gap-1">
                    <CheckCircle size={16} /> {fileName}
                  </p>
                )}
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {/* Paste Area */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Or paste text directly
            </label>
            <textarea
              value={documentContent}
              onChange={(e) => setDocumentContent(e.target.value)}
              onPaste={handlePaste}
              placeholder="Paste document content here... You can also paste from clipboard."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent resize-none"
              rows={8}
            />
          </div>

          {/* Errors */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
              <div>
                <h3 className="font-medium text-red-900">Error</h3>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {extractionError && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex gap-3">
              <AlertCircle className="text-yellow-600 flex-shrink-0" size={20} />
              <div>
                <h3 className="font-medium text-yellow-900">Warning</h3>
                <p className="text-yellow-700 text-sm">{extractionError}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
              <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
              <div>
                <h3 className="font-medium text-green-900">Success!</h3>
                <p className="text-green-700 text-sm">
                  Document uploaded and processed. {extractedEventsCount} events extracted, {approvedEventsCount} auto-approved{detectedCoursesCount > 0 ? `, ${detectedCoursesCount} course${detectedCoursesCount !== 1 ? 's' : ''} added to your Courses tab` : ''}.
                </p>
                {extractedEventsCount > approvedEventsCount && (
                  <p className="text-green-600 text-xs mt-1">
                    {extractedEventsCount - approvedEventsCount} events with lower confidence. View dashboard to review.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !documentContent.trim()}
            className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader size={20} className="animate-spin" />}
            {loading ? 'Processing...' : 'Upload & Extract Events'}
          </button>
        </form>
      </div>

      {/* Instructions */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-bold text-blue-900 mb-3">Supported Documents</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Course syllabi</li>
            <li>• Class schedules</li>
            <li>• Work shift schedules</li>
            <li>• Scholarship applications</li>
            <li>• Financial aid letters</li>
            <li>• Any text-based documents</li>
          </ul>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <h3 className="font-bold text-purple-900 mb-3">What We Extract</h3>
          <ul className="space-y-2 text-sm text-purple-800">
            <li>✓ Assignment deadlines</li>
            <li>✓ Exam dates and times</li>
            <li>✓ Class meetings</li>
            <li>✓ Work shift schedules</li>
            <li>✓ Scholarship deadlines</li>
            <li>✓ Financial deadlines</li>
          </ul>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8 flex gap-4">
        <Link
          href="/dashboard"
          className="flex-1 px-6 py-3 bg-gray-200 text-gray-900 font-semibold rounded-lg hover:bg-gray-300 transition-colors text-center"
        >
          ← Back to Dashboard
        </Link>
      </div>
      </div>
    </ProtectedRoute>
  );
}
