/**
 * Sanitizes and parses JSON outputs from AI models.
 * Handles markdown wrapping blocks (like ```json ... ```) or extra text around the JSON object.
 */
export function cleanAndParseJSON(text) {
  if (!text) {
    throw new Error('Received empty response from the AI model');
  }

  let cleaned = text.trim();

  // Strip Markdown Code Blocks if present
  if (cleaned.startsWith('```')) {
    // Matches ```json ... ``` or just ``` ... ```
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Fallback: search for the first '{' and last '}' to extract raw JSON block
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const extracted = cleaned.substring(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(extracted);
      } catch (innerErr) {
        throw new Error(`Failed to parse extracted JSON content: ${innerErr.message}`);
      }
    }

    throw new Error(`Failed to parse AI output as JSON: ${err.message}. Raw output: "${text.substring(0, 100)}..."`);
  }
}
