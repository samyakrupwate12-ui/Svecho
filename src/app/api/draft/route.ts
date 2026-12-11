import { NextRequest, NextResponse } from 'next/server';
import { getPublicBusinessProfileBySlug, getBusinessPremiumAccess } from '@/lib/business/actions';
import { isGroqConfigured } from '@/lib/groq/client';
import { generateGroqReviewDraft } from '@/lib/groq/service';
import { reserveDraftQuota, commitDraftQuota, releaseDraftQuota, isUnlimitedTestingEnabled } from '@/lib/gemini/quota';
import { filterAllowedKeywords, normalizeKeywords, resolveReviewKeywords } from '@/lib/reviewKeywords';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      slug,
      rating,
      language,
      experienceNotes,
      product,
      idempotencyKey: providedKey,
      selectedKeywords: rawKeywords,
    } = body;

    // Sanitise incoming selectedKeywords: string array, max 10 items, each max 60 chars
    const rawSelectedKeywords = normalizeKeywords(rawKeywords, 60).slice(0, 10);

    // 1. Validate Business Slug
    if (!slug || typeof slug !== 'string' || !slug.trim()) {
      return NextResponse.json(
        { error: 'validation_error', message: 'Business identifier is required.' },
        { status: 400 }
      );
    }

    const cleanSlug = slug.toLowerCase().trim();

    // 2. Validate Star Rating (1 to 5)
    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        {
          error: 'validation_error',
          message: 'Please select a valid rating from 1 to 5 stars before requesting a draft.',
        },
        { status: 400 }
      );
    }

    // 3. Validate Language
    if (!language || !['en', 'hi', 'mr'].includes(language)) {
      return NextResponse.json(
        {
          error: 'validation_error',
          message: 'Please choose a supported review language (English, Hindi, or Marathi).',
        },
        { status: 400 }
      );
    }

    // 4. Validate Meaningful Customer Experience Input
    // Keywords alone are sufficient; only reject if BOTH notes < 5 chars AND no keywords
    const cleanNotes = typeof experienceNotes === 'string' ? experienceNotes.trim() : '';
    if (cleanNotes.length < 5 && rawSelectedKeywords.length === 0) {
      return NextResponse.json(
        {
          error: 'validation_error',
          message:
            'Please select at least one keyword chip or share a few words about your visit before requesting a draft.',
        },
        { status: 400 }
      );
    }

    // 5. Load Business Profile from Database (scoped to slug)
    const business = await getPublicBusinessProfileBySlug(cleanSlug);
    if (!business) {
      return NextResponse.json(
        { error: 'not_found', message: 'Business profile not found.' },
        { status: 404 }
      );
    }

    // Resolve allowed keywords from business owner's saved keywords (with category fallback for older businesses)
    const { chips: allowedChips } = resolveReviewKeywords(business.keywords, business.category);
    const allowedKeywords = allowedChips.map((chip) => chip.label);
    const selectedKeywords = filterAllowedKeywords(rawSelectedKeywords, allowedKeywords, 10);

    if (cleanNotes.length < 5 && selectedKeywords.length === 0) {
      return NextResponse.json(
        {
          error: 'validation_error',
          message:
            'Please select at least one valid keyword chip or share a few words about your visit before requesting a draft.',
        },
        { status: 400 }
      );
    }

    // 6. Check if Groq API is configured
    if (!isGroqConfigured()) {
      return NextResponse.json(
        {
          error: 'ai_not_configured',
          message:
            'AI review drafting is currently unavailable. Please write your review directly or notify the store owner.',
          retryable: false,
        },
        { status: 503 }
      );
    }

    // 7. Resolve Client IP for Persistent Abuse Rate Limiting
    const forwarded = request.headers.get('x-forwarded-for');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : request.headers.get('x-real-ip') || '127.0.0.1';

    // 8. Generate or sanitize Idempotency Key
    const idempotencyKey =
      providedKey && typeof providedKey === 'string' && providedKey.length <= 128
        ? providedKey
        : crypto
            .createHash('sha256')
            .update(
              `${cleanSlug}:${numRating}:${product ? String(product).trim() : ''}:${selectedKeywords.join(',')}:${cleanNotes}:${language}`
            )
            .digest('hex');

    // 9. Check business Premium access and atomic quota reservation
    const premiumAccess = await getBusinessPremiumAccess(cleanSlug);
    // PostgreSQL RPC accepts INTEGER, so use its maximum value for
    // lifetime access rather than Number.MAX_SAFE_INTEGER (which overflows).
    const effectiveQuota = isUnlimitedTestingEnabled()
      ? 2147483647
      : premiumAccess.lifetime
      ? 2147483647
      : premiumAccess.isPremium
      ? 10
      : 3;

    const reservation = await reserveDraftQuota({
      slug: cleanSlug,
      idempotencyKey,
      clientIp,
      rating: numRating,
      language,
      product: product ? String(product).slice(0, 100) : undefined,
      maxQuota: effectiveQuota,
    });

    // Idempotent replay: return cached draft if already generated with this key
    if (reservation.alreadyCompleted && reservation.cachedDraftText) {
      return NextResponse.json({
        success: true,
        draftText: reservation.cachedDraftText,
        idempotent: true,
      });
    }

    if (!reservation.allowed) {
      if (reservation.quotaExhausted) {
        const defaultExhaustedMsg = premiumAccess.lifetime
          ? 'This business has lifetime AI drafting access. Please contact support if you see this message again.'
          : premiumAccess.isPremium
          ? 'This business has reached its limit of 10 AI drafts. You can still write your review directly and post to Google.'
          : 'This business has reached its limit of 3 free trial AI drafts. You can still write your review directly and post to Google.';
        return NextResponse.json(
          {
            error: 'quota_exhausted',
            message: reservation.errorMessage || defaultExhaustedMsg,
            quotaExhausted: true,
          },
          { status: 403 }
        );
      }

      if (reservation.rateLimited) {
        return NextResponse.json(
          {
            error: 'rate_limited',
            message: reservation.errorMessage || 'Too many requests. Please wait a moment before trying again.',
            retryable: true,
          },
          { status: 429 }
        );
      }

      return NextResponse.json(
        {
          error: 'reservation_failed',
          message: reservation.errorMessage || 'Unable to reserve drafting quota slot.',
          retryable: true,
        },
        { status: 400 }
      );
    }

    const reservationId = reservation.reservationId!;

    // 10. Generate Review Draft using Groq (OpenAI-compatible endpoint)
    try {
      const draftResult = await generateGroqReviewDraft({
        rating: numRating,
        product: product ? String(product).slice(0, 100) : undefined,
        experienceNotes: cleanNotes,
        selectedKeywords,
        language,
        businessName: business.name,
        businessCategory: business.category,
        businessKeywords: allowedKeywords,
      });

      // 11. Commit Quota Reservation upon Successful Generation
      await commitDraftQuota(reservationId, draftResult.draftText, cleanSlug);

      return NextResponse.json({
        success: true,
        draftText: draftResult.draftText,
        model: draftResult.model,
      });
    } catch (genError: any) {
      // 12. Generation Failed: Immediately Release Reserved Quota Slot
      console.error('Groq generation failed, releasing quota slot:', genError?.message || genError);
      await releaseDraftQuota(reservationId, genError?.message, cleanSlug);

      return NextResponse.json(
        {
          error: 'generation_failed',
          message: 'We couldn’t generate a draft. Please try again.',
          retryable: true,
        },
        { status: 502 }
      );
    }
  } catch (error: any) {
    console.error('Unhandled draft API error:', error);
    return NextResponse.json(
      {
        error: 'server_error',
        message: 'An unexpected error occurred while processing your draft request.',
        retryable: true,
      },
      { status: 500 }
    );
  }
}
