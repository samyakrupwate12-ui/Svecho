/**
 * Svecho Premium Plan Catalogue
 *
 * Single source of truth for plan IDs, prices, durations, and copy.
 * Used by: pricing page, payment page, create-order API, verify-payment API, dashboard.
 *
 * IMPORTANT:
 * - Amounts are in paise (1 INR = 100 paise).
 * - Backend resolves price from this catalogue; never trust browser-supplied amounts.
 * - Do NOT remove plans from this list as existing paid orders reference their plan IDs.
 *   Mark discontinued plans as `active: false` instead.
 */

export type PlanId = 'yearly' | 'two_years' | 'three_years' | 'lifetime';

export interface Plan {
  id: PlanId;
  /** Display name shown to customers */
  name: string;
  /** Amount in paise */
  amountPaise: number;
  /** Display price string */
  priceDisplay: string;
  /** Short validity label */
  validityLabel: string;
  /** Longer description for checkout modal */
  description: string;
  /** Whether the plan is currently offered */
  active: boolean;
  /** Optional badge text shown on pricing cards */
  badge?: string;
  /** Features bullet list for the pricing card */
  features: string[];
  /** CTA button label */
  ctaLabel: string;
  /**
   * Duration in calendar months. null = lifetime (no expiry).
   * 12 = 1 calendar year, 24 = 2 calendar years.
   */
  durationMonths: number | null;
  /** Duration in calendar years for exact year arithmetic. null = lifetime */
  durationYears: number | null;
}

export const PLANS: Record<PlanId, Plan> = {
  yearly: {
    id: 'yearly',
    name: '1 Year',
    amountPaise: 99900,
    priceDisplay: '₹999',
    validityLabel: '1 year',
    description: 'Svecho Premium — 1 Year',
    active: true,
    features: [
      '1 year of Svecho Premium access',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      '2 branded QR stickers supplied once',
      'Initial business setup',
      'Business dashboard and draft usage tracking',
      'Support throughout your subscription',
    ],
    ctaLabel: 'Get 1 Year',
    durationMonths: 12,
    durationYears: 1,
  },
  two_years: {
    id: 'two_years',
    name: '2 Years',
    amountPaise: 179900,
    priceDisplay: '₹1,799',
    validityLabel: '2 years',
    description: 'Svecho Premium — 2 Years',
    active: true,
    badge: 'Recommended',
    features: [
      '2 years of Svecho Premium access',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      '2 branded QR stickers supplied once',
      'Initial business setup',
      'Business dashboard and draft usage tracking',
      'Support throughout your subscription',
      'Save ₹199 compared with two annual purchases',
    ],
    ctaLabel: 'Get 2 Years',
    durationMonths: 24,
    durationYears: 2,
  },
  three_years: {
    id: 'three_years',
    name: '3 Years',
    amountPaise: 249900,
    priceDisplay: '₹2,499',
    validityLabel: '3 years',
    description: 'Svecho Premium — 3 Years',
    active: true,
    badge: 'Best Value',
    features: [
      '3 years of Svecho Premium access',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      '2 branded QR stickers supplied once',
      'Initial business setup',
      'Business dashboard and draft usage tracking',
      'Support throughout your subscription',
      'Save ₹498 compared with three annual purchases',
    ],
    ctaLabel: 'Get 3 Years',
    durationMonths: 36,
    durationYears: 3,
  },
  lifetime: {
    id: 'lifetime',
    name: 'Lifetime',
    amountPaise: 129900,
    priceDisplay: '₹1,299',
    validityLabel: 'Lifetime',
    description: 'Svecho Premium — Lifetime',
    active: false,
    badge: 'One-Time Payment',
    features: [
      'Lifetime access to current Premium features',
      'AI-assisted review drafting',
      'Drafts in English, Hindi and Marathi',
      'Personalised business review page',
      'QR code for customer access',
      'Business dashboard and draft usage tracking',
      'Customer support',
      'No renewal payments',
    ],
    ctaLabel: 'Get Lifetime',
    durationMonths: null,
    durationYears: null,
  },
};

/** Ordered list for display (pricing page, etc.) */
export const PLAN_LIST: Plan[] = [PLANS.yearly, PLANS.two_years, PLANS.three_years];

/**
 * Resolves a plan by ID. Returns null for unknown or inactive plan IDs.
 * Always use this server-side when resolving prices from client-supplied plan IDs.
 */
export function resolvePlan(planId: string): Plan | null {
  if (!(planId in PLANS)) return null;
  const plan = PLANS[planId as PlanId];
  if (!plan.active) return null;
  return plan;
}

/**
 * Adds exact calendar years to a date, correctly handling leap-year dates (Feb 29).
 * E.g., Feb 29, 2028 + 1 year -> Feb 28, 2029 (non-leap year).
 * E.g., Feb 29, 2028 + 4 years -> Feb 29, 2032 (leap year).
 */
export function addCalendarYears(base: Date, years: number): Date {
  const result = new Date(base);
  const originalMonth = base.getMonth();
  const originalDay = base.getDate();

  result.setFullYear(result.getFullYear() + years);

  // If original was Feb 29 and the destination year is not a leap year,
  // JS will roll over to March 1. In that case, clamp to Feb 28.
  if (originalMonth === 1 && originalDay === 29 && result.getMonth() === 2) {
    result.setDate(0); // Sets to last day of February
  }

  return result;
}

/**
 * Computes the subscription expiry date for a purchase made now (or extending an existing one).
 *
 * @param plan - The purchased plan (or plan snapshot with durationMonths/durationYears)
 * @param currentExpiryIso - ISO string of existing expiry, or null/undefined if none
 * @returns ISO string of new expiry, or null for lifetime
 *
 * Rules:
 * - Lifetime purchase → returns null (no expiry)
 * - If currentExpiry is in the future, extends from currentExpiry (renewal)
 * - Otherwise, extends from now
 * - Handles leap years correctly via calendar year arithmetic
 */
export function computeNewExpiry(
  plan: Pick<Plan, 'durationMonths'> & { durationYears?: number | null },
  currentExpiryIso?: string | null
): string | null {
  if (plan.durationMonths === null) {
    // Lifetime — no expiry
    return null;
  }

  const now = new Date();
  let base: Date;

  if (currentExpiryIso) {
    const existing = new Date(currentExpiryIso);
    // Only extend from existing expiry if it's still in the future
    base = existing > now ? existing : now;
  } else {
    base = now;
  }

  // Use calendar years if available, otherwise compute from months
  const years = plan.durationYears ?? (plan.durationMonths ? plan.durationMonths / 12 : 1);
  const result = addCalendarYears(base, years);

  return result.toISOString();
}


