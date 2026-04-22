import { BugReport } from './types';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function analyzeScreenshot(imageBase64: string, apiKey: string): Promise<string> {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct', // Vision model
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'You are a QA engineer. Analyze this screenshot and describe what bug or issue is visible. Be specific about UI elements, error messages, layout problems, or unexpected behavior.',
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/png;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => null);
    throw new Error(`Groq API error: ${response.status} ${response.statusText}${errorText ? ` - ${errorText}` : ''}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content;
}

export async function generateReport(visualDescription: string, userNotes: string = '', apiKey: string): Promise<BugReport> {
  const prompt = `Based on this visual description of a bug: "${visualDescription}"
${userNotes ? `Additional user notes: "${userNotes}"` : ''}

Generate a structured bug report in JSON format with the following fields:
- title: A concise title for the bug
- description: Detailed description of the issue
- stepsToReproduce: Array of steps to reproduce the bug
- expectedBehavior: What should happen
- actualBehavior: What actually happens
- severity: Critical, High, Medium, or Low
- environment: Browser and OS information (assume modern browser if not specified)

Return only the JSON object, no additional text.`;

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant', // Text model
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => null);
    throw new Error(`Groq API error: ${response.status} ${response.statusText}${errorText ? ` - ${errorText}` : ''}`);
  }

  const data = await response.json();
  const content =
    data.choices?.[0]?.message?.content ??
    data.choices?.[0]?.text ??
    JSON.stringify(data);

  if (typeof content !== 'string') {
    throw new Error(`Unexpected Groq response format: ${JSON.stringify(content)}`);
  }

  const trimmed = content.trim();

  try {
    return JSON.parse(trimmed);
  } catch (error) {
    const jsonMatch = trimmed.match(/({[\s\S]*})/);
    const arrayMatch = trimmed.match(/(\[[\s\S]*\])/);
    const fallback = jsonMatch?.[1] ?? arrayMatch?.[1];

    if (fallback) {
      try {
        return JSON.parse(fallback);
      } catch {
        // fallback to full error below
      }
    }

    throw new Error(`Failed to parse AI response as JSON. Raw response: ${trimmed.slice(0, 1000)}`);
  }
}

export async function testGroqConnection(apiKey: string): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 10,
      }),
    });

    if (response.ok) {
      return { success: true, message: 'Groq API key is valid' };
    } else {
      return { success: false, message: `Invalid API key: ${response.statusText}` };
    }
  } catch (error) {
    return { success: false, message: `Connection failed: ${error}` };
  }
}