import { getGeminiClient, getGeminiModelName } from './client';
import {
  buildReviewUserPrompt,
  cleanGeneratedReviewText,
  REVIEW_SYSTEM_INSTRUCTION,
  type DraftGenerationResult,
  type GenerateDraftParams,
} from '@/lib/ai/reviewPrompt';

export type { DraftGenerationResult, GenerateDraftParams };

export async function generateGeminiReviewDraft(
  params: GenerateDraftParams
): Promise<DraftGenerationResult> {
  const ai = getGeminiClient();
  const modelName = getGeminiModelName();
  const userPrompt = buildReviewUserPrompt(params);

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        systemInstruction: REVIEW_SYSTEM_INSTRUCTION,
        temperature: 0.6,
      },
    });

    const candidateText = response.text?.trim();

    if (!candidateText) {
      throw new Error('Gemini returned an empty draft response.');
    }

    // Clean any accidental markdown quotes or wrappers
    const cleanedText = cleanGeneratedReviewText(candidateText);

    return {
      draftText: cleanedText,
      model: modelName,
    };
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    // Surface user-friendly error classifications
    if (error?.status === 429 || error?.message?.includes('RESOURCE_EXHAUSTED')) {
      throw new Error(
        'Gemini free tier rate limit reached. Please wait a moment and tap Retry.'
      );
    }
    if (error?.status === 400 || error?.message?.includes('API_KEY_INVALID')) {
      throw new Error(
        'Gemini API key is invalid or not authorized. Please check your GEMINI_API_KEY setting.'
      );
    }
    throw new Error(
      error?.message || 'Failed to generate review draft with Gemini.'
    );
  }
}
