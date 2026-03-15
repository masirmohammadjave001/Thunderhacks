/**
 * AI Insights Service
 * Generates recommendations based on approved student events and risk data
 * 
 * CRITICAL RULE: Do NOT generate fake insights or mock recommendations.
 * If AI provider is not available, throw an error that UI must handle.
 */

import { AIInsight, ApprovedEvent, StudentRiskProfile } from '@/types';

/**
 * Generate insights from student's approved events and risk profile
 * 
 * CRITICAL: This requires real AI API call. If AI is not configured,
 * this will throw an error. UI must catch and show "Insights unavailable".
 * 
 * @throws Error if AI provider is not configured or API call fails
 */
export async function generateStudentInsights(
  events: ApprovedEvent[],
  riskProfile: StudentRiskProfile | null
): Promise<AIInsight[]> {
  // Check if we have AI configured
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error(
      'AI provider not configured. Cannot generate insights. Please set NEXT_PUBLIC_OPENAI_API_KEY or NEXT_PUBLIC_ANTHROPIC_API_KEY.'
    );
  }

  // Build context about student's situation
  const eventSummary = buildEventSummary(events);
  const riskContext = riskProfile ? buildRiskContext(riskProfile) : 'No risk data available.';

  const prompt = `You are an academic advisor helping a student manage their workload and priorities.

Student's upcoming events:
${eventSummary}

Student's risk profile:
${riskContext}

Based on this information, provide 3-5 specific, actionable insights to help the student succeed.
Format your response as a JSON array of insights with this structure:
[
  {
    "title": "Short insight title",
    "description": "Detailed explanation",
    "priority": "low" | "medium" | "high",
    "actionItems": ["Action 1", "Action 2"]
  }
]

Only respond with valid JSON, no extra text.`;

  try {
    const useOpenAI = !!process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    
    if (useOpenAI) {
      return await callOpenAI(prompt);
    } else {
      return await callAnthropic(prompt);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate insights: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Generate questionnaire answers with evidence from documents
 * Uses AI to analyze uploaded documents and answer structured questions
 * 
 * CRITICAL: Requires real AI call and uploaded documents. If either is missing,
 * throws error for UI to display appropriate message.
 * 
 * @throws Error if AI not configured or documents unavailable
 */
export async function generateQuestionnaireAnswers(
  questions: string[],
  documentTexts: { [key: string]: string }
): Promise<Array<{ question: string; answer: string; evidence: string; confidence: number }>> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY;
  
  if (!apiKey) {
    throw new Error(
      'AI provider not configured. Cannot answer questionnaire.'
    );
  }

  if (Object.keys(documentTexts).length === 0) {
    throw new Error(
      'No student documents uploaded. Cannot answer questionnaire without supporting evidence.'
    );
  }

  const documentContext = Object.entries(documentTexts)
    .map(([name, text]) => `[Document: ${name}]\n${text}`)
    .join('\n\n');

  const questionsList = questions.map((q, i) => `${i + 1}. ${q}`).join('\n');

  const prompt = `You are a policy analyst helping evaluate student eligibility and status based on documentation.

Available documents:
${documentContext}

Please answer these questions based ONLY on information in the documents provided:
${questionsList}

For each answer, provide:
1. Your answer (yes/no/explanation)
2. Supporting evidence quote from the document
3. Source document name
4. Confidence 0-100

Format as JSON:
[
  {
    "question": "Question",
    "answer": "Your answer",
    "evidence": "Quote supporting answer",
    "sourceDocument": "Document name",
    "confidence": 85
  }
]

If information is not found in documents, mark confidence as low and note what is missing.
Only return valid JSON.`;

  try {
    const useOpenAI = !!process.env.NEXT_PUBLIC_OPENAI_API_KEY;
    
    if (useOpenAI) {
      const response = await callOpenAIRaw(prompt);
      return JSON.parse(response);
    } else {
      const response = await callAnthropicRaw(prompt);
      return JSON.parse(response);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate questionnaire answers: ${error.message}`);
    }
    throw error;
  }
}

// Helper function to build event summary for prompt
function buildEventSummary(events: ApprovedEvent[]): string {
  if (events.length === 0) {
    return 'No upcoming events scheduled.';
  }

  const eventsByType: { [key: string]: number } = {};
  const upcomingCount = events.filter(e => new Date(e.date) > new Date()).length;

  events.forEach(e => {
    eventsByType[e.type] = (eventsByType[e.type] || 0) + 1;
  });

  const typeSum = Object.entries(eventsByType)
    .map(([type, count]) => `${type}: ${count}`)
    .join(', ');

  return `Total events: ${events.length}, Upcoming: ${upcomingCount}. Breakdown by type: ${typeSum}`;
}

// Helper to build risk context for prompt
function buildRiskContext(profile: StudentRiskProfile): string {
  return `
Overall Risk: ${profile.overallRisk}
Academic Risk: ${profile.academicRisk}
Financial Risk: ${profile.financialRisk}
Wellness Risk: ${profile.wellnessRisk}
Key Risk Factors: ${profile.riskFactors.join(', ')}`;
}

// OpenAI API call
async function callOpenAI(prompt: string): Promise<AIInsight[]> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`OpenAI error: ${error.error?.message}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  return JSON.parse(content);
}

// OpenAI raw response (returns string)
async function callOpenAIRaw(prompt: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`OpenAI error: ${error.error?.message}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Anthropic API call
async function callAnthropic(prompt: string): Promise<AIInsight[]> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY || '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.NEXT_PUBLIC_ANTHROPIC_MODEL || 'claude-3-sonnet-20240229',
      max_tokens: 1500,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Anthropic error: ${error.error?.message}`);
  }

  const data = await response.json();
  const content = data.content[0].text;
  return JSON.parse(content);
}

// Anthropic raw response (returns string)
async function callAnthropicRaw(prompt: string): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY || '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.NEXT_PUBLIC_ANTHROPIC_MODEL || 'claude-3-sonnet-20240229',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Anthropic error: ${error.error?.message}`);
  }

  const data = await response.json();
  return data.content[0].text;
}
