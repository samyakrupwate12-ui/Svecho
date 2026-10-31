import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';

export interface ReserveQuotaResult {
  allowed: boolean;
  reservationId?: string;
  alreadyCompleted?: boolean;
  cachedDraftText?: string;
  quotaExhausted?: boolean;
  rateLimited?: boolean;
  errorMessage?: string;
}

export interface CommitQuotaResult {
  success: boolean;
  draftsCreated?: number;
}

function hashClientIp(ip: string): string {
  const salt = process.env.RATE_LIMIT_SALT || 'svecho-salt-2026';
  return crypto.createHash('sha256').update(`${ip}:${salt}`).digest('hex').slice(0, 32);
}

/**
 * Returns true when the server-side testing bypass flag is explicitly set to "true".
 * Only readable server-side (no NEXT_PUBLIC_ prefix). Never trust client input for this.
 */
export function isUnlimitedTestingEnabled(): boolean {
  return process.env.AI_DRAFTS_UNLIMITED_TESTING === 'true';
}

/**
 * Atomically reserves a trial draft slot in the database for the given business.
 * Enforces:
 * 1. 3 successful trial drafts limit per business across concurrent requests
 * 2. Request idempotency using the client-supplied idempotency key
 * 3. Rate limiting by hashed IP
 */
export async function reserveDraftQuota(params: {
  slug: string;
  idempotencyKey: string;
  clientIp: string;
  rating?: number;
  language?: string;
  product?: string;
  maxQuota?: number;
}): Promise<ReserveQuotaResult> {
  const supabase = await createClient();
  const ipHash = hashClientIp(params.clientIp || '127.0.0.1');
  const maxQuota = params.maxQuota ?? 3;

  // ── Testing bypass ────────────────────────────────────────────────────────
  // When AI_DRAFTS_UNLIMITED_TESTING=true, skip all quota/rate-limit checks
  // and return a synthetic reservation so generation proceeds immediately.
  // Usage tracking (commit/release) still runs as normal.
  if (isUnlimitedTestingEnabled()) {
    return {
      allowed: true,
      reservationId: `unlimited-testing-${crypto.randomUUID()}`,
    };
  }
  // ─────────────────────────────────────────────────────────────────────────

  try {
    // Attempt atomic database reservation via PostgreSQL RPC
    const { data, error } = await supabase.rpc('reserve_draft_quota', {
      p_business_slug: params.slug,
      p_idempotency_key: params.idempotencyKey,
      p_client_ip_hash: ipHash,
      p_rating: params.rating || null,
      p_language: params.language || null,
      p_product: params.product || null,
      p_max_quota: maxQuota,
    });

    if (!error && data) {
      if (data.already_completed) {
        return {
          allowed: true,
          alreadyCompleted: true,
          cachedDraftText: data.draft_text,
          reservationId: data.reservation_id,
        };
      }

      if (data.success) {
        return {
          allowed: true,
          reservationId: data.reservation_id,
        };
      }

      if (data.error === 'quota_exhausted') {
        return {
          allowed: false,
          quotaExhausted: true,
          errorMessage:
            data.message ||
            'This business has reached its 10 free trial drafts limit. Customers can still write reviews directly.',
        };
      }

      if (data.error === 'rate_limit_exceeded') {
        return {
          allowed: false,
          rateLimited: true,
          errorMessage: data.message || 'Too many requests. Please wait a moment before trying again.',
        };
      }

      return {
        allowed: false,
        errorMessage: data.message || 'Could not reserve drafting slot.',
      };
    }

    // Direct fallback if RPC is not yet registered in remote database
    console.warn('reserve_draft_quota RPC not found or returned error, using direct table fallback:', error?.message);

    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('id, drafts_created, drafts_reserved')
      .eq('slug', params.slug)
      .maybeSingle();

    if (bizError || !business) {
      return {
        allowed: false,
        errorMessage: 'Business profile not found.',
      };
    }

    const currentUsed = (business.drafts_created || 0) + (business.drafts_reserved || 0);
    if (currentUsed >= maxQuota) {
      return {
        allowed: false,
        quotaExhausted: true,
        errorMessage: 'This business has reached its 10 free trial drafts limit.',
      };
    }

    // Temporary fallback reservation
    const fallbackId = crypto.randomUUID();
    return {
      allowed: true,
      reservationId: fallbackId,
    };
  } catch (err: any) {
    console.error('Error reserving draft quota:', err);
    return {
      allowed: false,
      errorMessage: 'Database connection error during quota verification.',
    };
  }
}

/**
 * Commits the reserved quota upon successful Gemini generation.
 * Permanently increments drafts_created and stores draft_text for idempotency.
 */
export async function commitDraftQuota(
  reservationId: string,
  draftText: string,
  slug?: string
): Promise<CommitQuotaResult> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase.rpc('commit_draft_quota', {
      p_reservation_id: reservationId,
      p_draft_text: draftText,
    });

    if (!error && data?.success) {
      return { success: true, draftsCreated: data.drafts_created };
    }

    // Fallback if RPC not applied
    if (slug) {
      const { data: biz } = await supabase
        .from('businesses')
        .select('drafts_created')
        .eq('slug', slug)
        .maybeSingle();

      const newCount = (biz?.drafts_created || 0) + 1;
      await supabase
        .from('businesses')
        .update({ drafts_created: newCount })
        .eq('slug', slug);

      return { success: true, draftsCreated: newCount };
    }

    return { success: true };
  } catch (err) {
    console.error('Error committing draft quota:', err);
    return { success: false };
  }
}

/**
 * Releases the reserved quota if Gemini generation fails.
 * Immediately restores the slot for the business.
 */
export async function releaseDraftQuota(
  reservationId: string,
  errorMessage?: string,
  slug?: string
): Promise<void> {
  const supabase = await createClient();

  try {
    await supabase.rpc('release_draft_quota', {
      p_reservation_id: reservationId,
      p_error_message: errorMessage || 'Generation failed',
    });
  } catch (err) {
    console.error('Error releasing draft quota:', err);
  }
}

/**
 * Retrieves the current trial status for a business by slug
 */
export async function getBusinessTrialStatus(slug: string): Promise<{
  draftsCreated: number;
  maxQuota: number;
  quotaExhausted: boolean;
}> {
  const supabase = await createClient();

  // When unlimited testing is active, always report quota as not exhausted
  // so the frontend never shows the trial-limit banner.
  if (isUnlimitedTestingEnabled()) {
    return { draftsCreated: 0, maxQuota: Number.MAX_SAFE_INTEGER, quotaExhausted: false };
  }

  try {
    const { data, error } = await supabase.rpc('get_business_trial_status', {
      p_business_slug: slug,
    });

    if (!error && data?.success) {
      return {
        draftsCreated: data.drafts_created ?? 0,
        maxQuota: data.max_quota ?? 3,
        quotaExhausted: Boolean(data.quota_exhausted),
      };
    }

    // Direct table query fallback
    const { data: biz } = await supabase
      .from('businesses')
      .select('drafts_created, draft_quota')
      .eq('slug', slug)
      .maybeSingle();

    const draftsCreated = biz?.drafts_created ?? 0;
    const maxQuota = biz?.draft_quota ?? 3;

    return {
      draftsCreated,
      maxQuota,
      quotaExhausted: draftsCreated >= maxQuota,
    };
  } catch (err) {
    return {
      draftsCreated: 0,
      maxQuota: 3,
      quotaExhausted: false,
    };
  }
}
