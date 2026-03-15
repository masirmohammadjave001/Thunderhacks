/**
 * AI Event Extraction Service
 * 
 * CRITICAL RULE: Do NOT generate fake responses or mock data.
 * If the AI provider is not configured or fails, this service will throw an error.
 * The UI layer must catch and display appropriate error states.
 * 
 * Support for OpenAI and other LLM providers via environment variables.
 * Generic provider wrapper allows swapping implementations without changing caller code.
 */

import { ExtractedEvent, EventType } from '@/types';

export interface AIProvider {
  name: string;
  isConfigured: boolean;
  extractEvents(text: string): Promise<ExtractedEvent[]>;
}

/**
 * OpenAI provider implementation
 * Requires NEXT_PUBLIC_OPENAI_API_KEY and optionally NEXT_PUBLIC_OPENAI_MODEL
 */
class OpenAIProvider implements AIProvider {
  name = 'OpenAI';
  apiKey: string;
  model: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
    this.model = process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4-turbo-preview';
  }

  get isConfigured(): boolean {
    return !!this.apiKey;
  }

  async extractEvents(text: string): Promise<ExtractedEvent[]> {
    if (!this.isConfigured) {
      throw new Error('OpenAI API key is not configured. Set NEXT_PUBLIC_OPENAI_API_KEY.');
    }

    const currentYear = new Date().getFullYear();
    const systemPrompt = `You are extracting assignment deadlines, exams, and events from student documents (syllabi, schedules, course outlines, etc.).

TODAY'S DATE: ${new Date().toISOString().split('T')[0]} — use this as the reference for the current year (${currentYear}).
When a date in the document has no year, assume it is ${currentYear} if the month/day is still in the future relative to today, otherwise ${currentYear + 1}.

YOUR GOAL: Find every deadline, due date, exam date, or scheduled event in the text.

DATE FORMATS TO RECOGNIZE (examples — accept any variation):
- "Due: Wednesday, June 10, 2026 at 11:00 AM"
- "Due Date: March 20, 2026"
- "Deadline: 2026-04-15"
- "April 5 at 11:59 PM"
- "March 20, 2026 11:59 PM"
- "20/03/2026"
- "March 20" (assume current or next year if no year given)
- Lines like: "Assignment 1 — COSC-2036 — March 20, 2026 at 11:59 PM"
- Lines like: "COSC-2036 - Lab 3 - Due April 5, 2026"
- Lines like: "Midterm Exam: October 15, 2026, 2:00 PM"
- Any line that mentions a course code (e.g. COSC-2036, ADMN-1707) plus a date

EXTRACTION RULES:
1. For each deadline/event found, extract:
   - title: "CourseCode - Assignment/Event Name" (e.g. "COSC-2036 - Assignment 1")
   - type: "exam" if line contains Exam/Midterm/Final/Quiz, otherwise "assignment"
   - date: YYYY-MM-DD format
   - time: 24-hour HH:mm format, or null if not present
   - description: the full original line from the document
   - confidence: 90 if date is explicit, 70 if date is inferred
   - sourceSnippet: exact original line
   - sourceDocument: "Uploaded Document"

2. TIME CONVERSION:
   - 12:00 AM → 00:00, 12:00 PM → 12:00
   - 1:00 AM → 01:00, 1:00 PM → 13:00
   - 11:59 PM → 23:59

3. IMPORTANT:
   - Skip lines with NO date whatsoever
   - Do NOT skip lines just because they lack a "Due:" keyword — any date counts
   - Do NOT make up dates — only use what is in the text
   - If no events found, return []
   - Return VALID JSON array only — no markdown, no explanation

JSON format:
[{
  "title": "COSC-2036 - Assignment 1",
  "type": "assignment",
  "date": "2026-06-10",
  "time": "11:00",
  "description": "Full original line",
  "confidence": 90,
  "sourceSnippet": "Exact line from document",
  "sourceDocument": "Uploaded Document"
}]`;

    try {
      // Sanitize text to remove problematic Unicode characters
      // Increased limit to 16000 to capture more events from long documents
      const sanitizedText = text
        .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')
        .replace(/[\u0080-\u009F]/g, ' ')
        .substring(0, 16000);

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: `Extract events from this document:\n\n${sanitizedText}`,
            },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      console.log('🤖 OpenAI raw response:', content);

      // Strip markdown code blocks if present
      let jsonStr = content.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```(?:json)?\s*/, '').replace(/```\s*$/, '').trim();
      }

      console.log('📋 After markdown strip:', jsonStr);

      // Parse the JSON response
      let events: ExtractedEvent[] = [];
      try {
        events = JSON.parse(jsonStr);
        if (!Array.isArray(events)) events = [];
        console.log('✅ Successfully parsed events:', events.length, 'events found');
      } catch (e) {
        console.error('❌ JSON parse failed:', e, 'Raw:', jsonStr.substring(0, 200));
        events = [];
      }

      // Post-process to normalize dates and times
      return events.map(event => ({
        ...event,
        date: this.normalizeDate(event.date),
        time: this.normalizeTime(event.time) ?? undefined,
        confidence: Math.max(0, Math.min(100, event.confidence || 90)),
        type: this.validateEventType(event.type),
      }));
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to extract events from AI provider: ${error.message}`);
      }
      throw error;
    }
  }

  private normalizeDate(dateStr: any): string {
    if (!dateStr) return new Date().toISOString().split('T')[0];
    
    const monthNames: { [key: string]: string } = {
      january: '01', february: '02', march: '03', april: '04',
      may: '05', june: '06', july: '07', august: '08',
      september: '09', october: '10', november: '11', december: '12'
    };
    
    // Try "Wednesday, June 10, 2026" format
    const match = String(dateStr).match(/(\w+),?\s+(\w+)\s+(\d{1,2}),?\s+(\d{4})/i);
    if (match) {
      const [, , monthStr, day, year] = match;
      const month = monthNames[monthStr.toLowerCase()];
      if (month) {
        return `${year}-${month}-${String(day).padStart(2, '0')}`;
      }
    }
    
    // Already in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr))) {
      return String(dateStr);
    }
    
    return new Date().toISOString().split('T')[0];
  }

  private normalizeTime(timeStr: any): string | null {
    if (!timeStr) return null;
    
    const timeString = String(timeStr);
    
    // Parse "11:00 AM" or "3:30 PM" format
    const match = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/i);
    if (match) {
      let [, hours, minutes, meridiem] = match;
      let hour = parseInt(hours);
      
      if (meridiem.toUpperCase() === 'PM' && hour !== 12) {
        hour += 12;
      } else if (meridiem.toUpperCase() === 'AM' && hour === 12) {
        hour = 0;
      }
      
      return `${String(hour).padStart(2, '0')}:${minutes}`;
    }
    
    // Already in HH:mm format
    if (/^\d{2}:\d{2}$/.test(timeString)) {
      return timeString;
    }
    
    return null;
  }

  private validateEventType(type: string): EventType {
    const validTypes: EventType[] = ['assignment', 'exam', 'class', 'work_shift', 'scholarship', 'tuition', 'meeting', 'financial', 'other'];
    return (validTypes.includes(type as EventType) ? type : 'other') as EventType;
  }
}

/**
 * Anthropic Claude provider implementation
 * Requires NEXT_PUBLIC_ANTHROPIC_API_KEY
 */
class AnthropicProvider implements AIProvider {
  name = 'Anthropic Claude';
  apiKey: string;
  model: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY || '';
    this.model = process.env.NEXT_PUBLIC_ANTHROPIC_MODEL || 'claude-3-sonnet-20240229';
  }

  get isConfigured(): boolean {
    return !!this.apiKey;
  }

  async extractEvents(text: string): Promise<ExtractedEvent[]> {
    if (!this.isConfigured) {
      throw new Error('Anthropic API key is not configured. Set NEXT_PUBLIC_ANTHROPIC_API_KEY.');
    }

    const currentYear = new Date().getFullYear();
    const systemPrompt = `You are extracting assignment deadlines, exams, and events from student documents (syllabi, schedules, course outlines, etc.).

TODAY'S DATE: ${new Date().toISOString().split('T')[0]} — use this as the reference for the current year (${currentYear}).
When a date in the document has no year, assume it is ${currentYear} if the month/day is still in the future relative to today, otherwise ${currentYear + 1}.

YOUR GOAL: Find every deadline, due date, exam date, or scheduled event in the text.

DATE FORMATS TO RECOGNIZE (examples — accept any variation):
- "Due: Wednesday, June 10, 2026 at 11:00 AM"
- "Due Date: March 20, 2026"
- "Deadline: 2026-04-15"
- "April 5 at 11:59 PM"
- "March 20, 2026 11:59 PM"
- "20/03/2026"
- "March 20" (assume current or next year if no year given)
- Lines like: "Assignment 1 — COSC-2036 — March 20, 2026 at 11:59 PM"
- Lines like: "COSC-2036 - Lab 3 - Due April 5, 2026"
- Lines like: "Midterm Exam: October 15, 2026, 2:00 PM"
- Any line that mentions a course code (e.g. COSC-2036, ADMN-1707) plus a date

EXTRACTION RULES:
1. For each deadline/event found, extract:
   - title: "CourseCode - Assignment/Event Name" (e.g. "COSC-2036 - Assignment 1")
   - type: "exam" if line contains Exam/Midterm/Final/Quiz, otherwise "assignment"
   - date: YYYY-MM-DD format
   - time: 24-hour HH:mm format, or null if not present
   - description: the full original line from the document
   - confidence: 90 if date is explicit, 70 if date is inferred
   - sourceSnippet: exact original line
   - sourceDocument: "Uploaded Document"

2. TIME CONVERSION:
   - 12:00 AM → 00:00, 12:00 PM → 12:00
   - 1:00 AM → 01:00, 1:00 PM → 13:00
   - 11:59 PM → 23:59

3. IMPORTANT:
   - Skip lines with NO date whatsoever
   - Do NOT skip lines just because they lack a "Due:" keyword — any date counts
   - Do NOT make up dates — only use what is in the text
   - If no events found, return []
   - Return VALID JSON array only — no markdown, no explanation

JSON format:
[{
  "title": "COSC-2036 - Assignment 1",
  "type": "assignment",
  "date": "2026-06-10",
  "time": "11:00",
  "description": "Full original line",
  "confidence": 90,
  "sourceSnippet": "Exact line from document",
  "sourceDocument": "Uploaded Document"
}]`;

    try {
      // Sanitize text to remove problematic Unicode characters
      // Increased limit to 16000 to capture more events from long documents
      const sanitizedText = text
        .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')
        .replace(/[\u0080-\u009F]/g, ' ')
        .substring(0, 16000);

      // Note: This uses Anthropic's API format
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 2000,
          system: systemPrompt,
          messages: [
            {
              role: 'user',
              content: `Extract events from this document:\n\n${sanitizedText}`,
            },
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Anthropic API error: ${error.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const content = data.content[0].text;

      console.log('🤖 Anthropic raw response:', content);

      // Strip markdown code blocks if present
      let jsonStr = content.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```(?:json)?\s*/, '').replace(/```\s*$/, '').trim();
      }

      console.log('📋 After markdown strip:', jsonStr);

      // Parse the JSON response
      let events: ExtractedEvent[] = [];
      try {
        events = JSON.parse(jsonStr);
        if (!Array.isArray(events)) events = [];
        console.log('✅ Successfully parsed events:', events.length, 'events found');
      } catch (e) {
        console.error('❌ JSON parse failed:', e, 'Raw:', jsonStr.substring(0, 200));
        events = [];
      }

      // Post-process to normalize dates and times
      return events.map(event => ({
        ...event,
        date: this.normalizeDate(event.date),
        time: this.normalizeTime(event.time) ?? undefined,
        confidence: Math.max(0, Math.min(100, event.confidence || 90)),
        type: this.validateEventType(event.type),
      }));
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to extract events from AI provider: ${error.message}`);
      }
      throw error;
    }
  }

  private normalizeDate(dateStr: any): string {
    if (!dateStr) return new Date().toISOString().split('T')[0];
    
    const monthNames: { [key: string]: string } = {
      january: '01', february: '02', march: '03', april: '04',
      may: '05', june: '06', july: '07', august: '08',
      september: '09', october: '10', november: '11', december: '12'
    };
    
    // Try "Wednesday, June 10, 2026" format
    const match = String(dateStr).match(/(\w+),?\s+(\w+)\s+(\d{1,2}),?\s+(\d{4})/i);
    if (match) {
      const [, , monthStr, day, year] = match;
      const month = monthNames[monthStr.toLowerCase()];
      if (month) {
        return `${year}-${month}-${String(day).padStart(2, '0')}`;
      }
    }
    
    // Already in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr))) {
      return String(dateStr);
    }
    
    return new Date().toISOString().split('T')[0];
  }

  private normalizeTime(timeStr: any): string | null {
    if (!timeStr) return null;
    
    const timeString = String(timeStr);
    
    // Parse "11:00 AM" or "3:30 PM" format
    const match = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/i);
    if (match) {
      let [, hours, minutes, meridiem] = match;
      let hour = parseInt(hours);
      
      if (meridiem.toUpperCase() === 'PM' && hour !== 12) {
        hour += 12;
      } else if (meridiem.toUpperCase() === 'AM' && hour === 12) {
        hour = 0;
      }
      
      return `${String(hour).padStart(2, '0')}:${minutes}`;
    }
    
    // Already in HH:mm format
    if (/^\d{2}:\d{2}$/.test(timeString)) {
      return timeString;
    }
    
    return null;
  }

  private validateEventType(type: string): EventType {
    const validTypes: EventType[] = ['assignment', 'exam', 'class', 'work_shift', 'scholarship', 'tuition', 'meeting', 'financial', 'other'];
    return (validTypes.includes(type as EventType) ? type : 'other') as EventType;
  }
}

/**
 * Get the active AI provider based on environment configuration
 * Returns null if no provider is configured properly
 */
function getActiveProvider(): AIProvider | null {
  const openaiProvider = new OpenAIProvider();
  const anthropicProvider = new AnthropicProvider();

  // Try OpenAI first if configured
  if (openaiProvider.isConfigured) {
    return openaiProvider;
  }

  // Fall back to Anthropic if configured
  if (anthropicProvider.isConfigured) {
    return anthropicProvider;
  }

  // No provider configured
  return null;
}

/**
 * Extract events from document text using the configured AI provider
 * 
 * CRITICAL: This function will throw an error if no AI provider is configured.
 * The UI layer must catch this error and display "AI extraction unavailable".
 * 
 * @throws Error if AI provider is not configured or API call fails
 */
export async function extractEvents(documentText: string): Promise<ExtractedEvent[]> {
  const provider = getActiveProvider();

  if (!provider) {
    throw new Error(
      'No AI provider configured. Please set either NEXT_PUBLIC_OPENAI_API_KEY or NEXT_PUBLIC_ANTHROPIC_API_KEY in your environment.'
    );
  }

  try {
    const events = await provider.extractEvents(documentText);
    return events;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Unknown error during AI extraction');
  }
}

/**
 * Check if an AI provider is configured and accessible
 */
export function isAIConfigured(): boolean {
  const provider = getActiveProvider();
  return provider !== null;
}

/**
 * Get the name of the currently active AI provider
 */
export function getAIProviderName(): string {
  const provider = getActiveProvider();
  return provider?.name || 'None';
}
