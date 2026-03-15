/**
 * AI Course Extraction Service
 *
 * Parses document text to detect enrolled courses (course code, name, instructor, etc.).
 * Mirrors the OpenAI pattern used by extractEvents.ts.
 * Returns an empty array if no courses are found or on failure — callers should handle gracefully.
 */

export interface ExtractedCourse {
  courseCode: string;
  courseName: string;
  instructor?: string;
  schedule?: string;
  room?: string;
  credits?: number;
}

export async function extractCourses(text: string): Promise<ExtractedCourse[]> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
  if (!apiKey) {
    throw new Error('OpenAI API key is not configured. Set NEXT_PUBLIC_OPENAI_API_KEY.');
  }

  const model = process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4-turbo-preview';

  const systemPrompt = `You are extracting enrolled course information from a student document (e.g. a course schedule, syllabus list, timetable, or registration confirmation).

WHAT TO LOOK FOR:
- Course codes like "COSC-2036", "ADMN-1707", "ECON-1006", "MATH 101", "ENG-200", etc.
- Course names / titles that appear near the course code
- Instructor / professor names if present
- Meeting schedule (days/times) if present (e.g. "Mon/Wed 10:00-11:15")
- Room or building if present
- Credit hours if present (e.g. "3 credits", "3.0 cr")

RULES:
1. Only extract distinct courses — do NOT create duplicates for the same courseCode
2. courseCode is REQUIRED — skip any entry without a recognizable course code
3. courseName is REQUIRED — use the full course title if available, otherwise use the code itself
4. All other fields are optional — only include them if clearly present in the text
5. Return valid JSON only — no markdown, no explanation
6. If no courses are found, return []

JSON format (array of objects):
[{
  "courseCode": "COSC-2036",
  "courseName": "Data Structures",
  "instructor": "Dr. Smith",
  "schedule": "Mon/Wed 10:00-11:15",
  "room": "Science 204",
  "credits": 3
}]`;

  const sanitizedText = text
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, ' ')
    .replace(/[\u0080-\u009F]/g, ' ')
    .substring(0, 16000);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Extract courses from this document:\n\n${sanitizedText}` },
      ],
      temperature: 0.2,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(`OpenAI API error: ${err.error?.message || response.statusText}`);
  }

  const data = await response.json();
  let jsonStr = (data.choices[0].message.content as string).trim();

  // Strip markdown code fences if present
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\s*/, '').replace(/```\s*$/, '').trim();
  }

  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) return [];
    // Validate required fields
    return parsed.filter(
      (c): c is ExtractedCourse =>
        typeof c.courseCode === 'string' &&
        c.courseCode.trim().length > 0 &&
        typeof c.courseName === 'string' &&
        c.courseName.trim().length > 0
    );
  } catch {
    console.error('extractCourses: JSON parse failed:', jsonStr.substring(0, 300));
    return [];
  }
}
