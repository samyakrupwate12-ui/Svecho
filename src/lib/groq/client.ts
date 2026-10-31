/**
 * Groq API client helpers (server-side only).
 * Never export these values to the client bundle or log the key.
 */

export function getGroqModelName(): string {
  return process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
}

export function isGroqConfigured(): boolean {
  const key = process.env.GROQ_API_KEY;
  return Boolean(key && key.trim() !== '' && !key.startsWith('your-'));
}

export function getGroqApiKey(): string {
  const key = process.env.GROQ_API_KEY;
  if (!key || key.trim() === '' || key.startsWith('your-')) {
    throw new Error(
      'Groq API key is not configured. Please add GROQ_API_KEY to your environment variables.'
    );
  }
  return key;
}
