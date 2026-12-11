'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { BusinessProfile, PublicBusinessProfile, DEFAULT_PUBLIC_BUSINESS } from '@/types/business';
import { slugify } from '@/lib/storage';
import { normalizeKeywords } from '@/lib/reviewKeywords';

export interface BusinessActionResult {
  error?: string;
  success?: boolean;
  profile?: BusinessProfile;
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-ref.supabase.co'
  );
}

// Maps database row to BusinessProfile
function mapDbToBusinessProfile(row: Record<string, any>): BusinessProfile {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    slug: row.slug,
    category: row.category,
    subcategory: row.subcategory,
    productsServices: Array.isArray(row.products_services) ? row.products_services : [],
    keywords: normalizeKeywords(row.keywords),
    city: row.city,
    address: row.address || '',
    googleReviewUrl: row.google_review_url,
    createdAt: row.created_at,
    draftsCreated: row.drafts_created ?? 0,
    googleClicks: row.google_clicks ?? 0,
    premiumPlanId: row.premium_plan_id ?? null,
    premiumExpiresAt: row.premium_expires_at ?? null,
    premiumLifetime: row.premium_lifetime ?? false,
  };
}

// Maps database row to PublicBusinessProfile (never exposes ownerId or internal metrics)
function mapDbToPublicProfile(row: Record<string, any>): PublicBusinessProfile {
  return {
    name: row.name,
    slug: row.slug,
    category: row.category,
    subcategory: row.subcategory,
    productsServices: Array.isArray(row.products_services) ? row.products_services : [],
    keywords: normalizeKeywords(row.keywords),
    city: row.city,
    address: row.address || '',
    googleReviewUrl: row.google_review_url,
  };
}

/**
 * Retrieves the authenticated owner's business profile.
 * Enforces owner isolation via both auth user check and Supabase RLS.
 */
export async function getOwnerBusinessProfile(): Promise<{
  profile: BusinessProfile | null;
  userEmail: string | null;
  userId: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { profile: null, userEmail: null, userId: null };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { profile: null, userEmail: null, userId: null };
  }

  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching owner business:', error);
    return { profile: null, userEmail: user.email ?? null, userId: user.id };
  }

  return {
    profile: data ? mapDbToBusinessProfile(data) : null,
    userEmail: user.email ?? null,
    userId: user.id,
  };
}

/**
 * Validates Google Review HTTPS URLs
 */
function isValidGoogleReviewUrl(url: string): boolean {
  if (!url.startsWith('https://')) return false;
  const validPatterns = [
    /^https:\/\/(www\.)?google\.[a-z.]+\/maps/i,
    /^https:\/\/maps\.app\.goo\.gl\/.+/i,
    /^https:\/\/g\.page\/.+/i,
    /^https:\/\/search\.google\.com\/local\/(writereview|placeinfo)/i,
    /^https:\/\/business\.google\.com\/.+/i,
  ];
  return validPatterns.some((pattern) => pattern.test(url));
}

/**
 * Saves or updates the authenticated owner's business profile.
 * Strictly guarantees that owners can only write their own business record.
 */
export async function saveOwnerBusinessAction(
  payload: {
    name: string;
    category: string;
    subcategory: string;
    productsServices: string[];
    keywords: string[];
    city: string;
    address: string;
    googleReviewUrl: string;
  }
): Promise<BusinessActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      error: 'Supabase credentials are not configured. Please add them to your .env.local file.',
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to save business details.' };
  }

  // Input validation
  const name = payload.name?.trim();
  const city = payload.city?.trim();
  const address = payload.address?.trim() || '';
  const googleReviewUrl = payload.googleReviewUrl?.trim();

  if (!name) return { error: 'Business name is required.' };
  if (!city) return { error: 'City or location is required.' };
  if (!googleReviewUrl) return { error: 'Google Review HTTPS link is required.' };
  if (!isValidGoogleReviewUrl(googleReviewUrl)) {
    return {
      error: 'Please enter a valid HTTPS Google Review or Maps link (e.g., https://maps.app.goo.gl/..., https://g.page/r/.../review, or https://www.google.com/maps/...).',
    };
  }
  if (!payload.productsServices || payload.productsServices.length === 0) {
    return { error: 'Please add at least one product or service offered.' };
  }

  // Check if owner already has a record
  const { data: existing } = await supabase
    .from('businesses')
    .select('id, slug')
    .eq('owner_id', user.id)
    .maybeSingle();

  let targetSlug: string;
  if (existing?.slug) {
    targetSlug = existing.slug;
  } else {
    // Generate base slug
    const baseSlug = slugify(name) || `biz-${Date.now()}`;
    // Verify uniqueness
    const { data: slugCheck } = await supabase
      .from('businesses')
      .select('id')
      .eq('slug', baseSlug)
      .maybeSingle();

    targetSlug = slugCheck ? `${baseSlug}-${user.id.slice(0, 4)}` : baseSlug;
  }

  const businessRow = {
    owner_id: user.id,
    name,
    slug: targetSlug,
    category: payload.category,
    subcategory: payload.subcategory,
    products_services: payload.productsServices,
    keywords: normalizeKeywords(payload.keywords),
    city,
    address,
    google_review_url: googleReviewUrl,
  };

  const { data: savedData, error: saveError } = await supabase
    .from('businesses')
    .upsert(businessRow, { onConflict: 'owner_id' })
    .select('*')
    .single();

  if (saveError) {
    console.error('Save business error:', saveError);
    return { error: saveError.message };
  }

  const profile = mapDbToBusinessProfile(savedData);

  revalidatePath('/dashboard');
  revalidatePath('/setup');
  revalidatePath(`/r/${targetSlug}`);

  return { success: true, profile };
}

/**
 * Checks whether a business by slug has active Premium access.
 * Respects lifetime status and expiration timestamp.
 */
export async function getBusinessPremiumAccess(slug: string): Promise<{
  isPremium: boolean;
  planId: string | null;
  lifetime: boolean;
  expiresAt: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { isPremium: false, planId: null, lifetime: false, expiresAt: null };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('businesses')
    .select('premium_plan_id, premium_expires_at, premium_lifetime')
    .eq('slug', slug.toLowerCase().trim())
    .maybeSingle();

  if (error || !data) {
    return { isPremium: false, planId: null, lifetime: false, expiresAt: null };
  }

  // Treat the explicit lifetime plan ID as lifetime entitlement too.
  // Older admin SQL updates may set premium_plan_id='lifetime' without
  // setting the newer premium_lifetime boolean.
  const planId = data.premium_plan_id ?? null;
  const isLifetime = Boolean(data.premium_lifetime) || planId === 'lifetime';
  const expiresAt = data.premium_expires_at;
  const isExpired = expiresAt ? new Date(expiresAt) <= new Date() : true;
  const isPremium = isLifetime || (!isExpired && Boolean(planId));

  return {
    isPremium,
    planId,
    lifetime: isLifetime,
    expiresAt: expiresAt ?? null,
  };
}
export async function getPublicBusinessProfileBySlug(
  slug: string
): Promise<PublicBusinessProfile | null> {
  const cleanSlug = slug.toLowerCase().trim();

  if (!isSupabaseConfigured()) {
    // Graceful fallback for demo slug when running without live DB credentials
    if (cleanSlug === 'sai-furniture') {
      return DEFAULT_PUBLIC_BUSINESS;
    }
    return null;
  }

  const supabase = await createClient();

  // Explicitly select ONLY public fields. DO NOT select owner_id or internal metrics.
  const { data, error } = await supabase
    .from('businesses')
    .select('name, slug, category, subcategory, products_services, keywords, city, address, google_review_url')
    .eq('slug', cleanSlug)
    .maybeSingle();

  if (error || !data) {
    // Allow fallback for default demo slug if table hasn't been seeded yet
    if (cleanSlug === 'sai-furniture') {
      return DEFAULT_PUBLIC_BUSINESS;
    }
    return null;
  }

  return mapDbToPublicProfile(data);
}
