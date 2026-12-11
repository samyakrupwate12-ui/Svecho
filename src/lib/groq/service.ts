import { getGroqApiKey, getGroqModelName } from './client';
import {
  buildReviewUserPrompt,
  cleanGeneratedReviewText,
  REVIEW_SYSTEM_INSTRUCTION,
  type DraftGenerationResult,
  type GenerateDraftParams,
} from '@/lib/ai/reviewPrompt';

export type { DraftGenerationResult, GenerateDraftParams };

/** Groq OpenAI-compatible response shape (only the fields we need). */
interface GroqChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function generateGroqReviewDraft(
  params: GenerateDraftParams
): Promise<DraftGenerationResult> {
  const apiKey = getGroqApiKey();
  const model = getGroqModelName();
  const userPrompt = buildReviewUserPrompt(params);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: REVIEW_SYSTEM_INSTRUCTION },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.6,
        // Keep responses concise and generation fast
        max_tokens: 256,
        reasoning_effort: 'low',
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      // Parse structured Groq error when available
      let parsedMessage: string | undefined;
      try {
        const parsed = JSON.parse(errorBody);
        parsedMessage = parsed?.error?.message;
      } catch {
        // ignore
      }

      if (response.status === 401) {
        throw new Error(
          'Groq API key is invalid or not authorized. Please check your GROQ_API_KEY setting.'
        );
      }
      if (response.status === 429) {
        throw new Error(
          'Groq rate limit reached. Please wait a moment and tap Retry.'
        );
      }
      if (response.status === 503 || response.status === 529) {
        throw new Error(
          'Groq is temporarily overloaded. Please wait a moment and tap Retry.'
        );
      }
      throw new Error(
        parsedMessage ||
          `Groq API error (HTTP ${response.status}). Please try again.`
      );
    }

    const data: GroqChatResponse = await response.json();
    const candidateText = data?.choices?.[0]?.message?.content?.trim();

    if (!candidateText) {
      throw new Error('Groq returned an empty draft response.');
    }

    // Clean any accidental markdown quotes or wrapper text
    const cleanedText = cleanGeneratedReviewText(candidateText);

    return {
      draftText: cleanedText,
      model,
    };
  } catch (error: any) {
    clearTimeout(timeout);

    if (error?.name === 'AbortError') {
      throw new Error(
        'The AI request timed out after 20 seconds. Please check your connection and tap Retry.'
      );
    }

    // Re-throw already-formatted errors from the block above
    throw error;
  }
}
