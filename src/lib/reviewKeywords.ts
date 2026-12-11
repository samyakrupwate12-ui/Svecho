/**
 * Keyword chip resolution and fallback definitions for the customer review flow.
 *
 * Primary source: the business owner's saved `public.businesses.keywords`.
 * Fallback (backward compatibility for older businesses with NULL or empty
 * `keywords`): static category-based keyword chips keyed by business category id.
 *
 * No AI call is ever made to generate keyword chips.
 */

export type KeywordSentiment = 'positive' | 'neutral' | 'negative';

export interface ReviewKeyword {
  label: string;
  sentiment: KeywordSentiment;
}

export interface ResolvedReviewKeywords {
  chips: ReviewKeyword[];
  /** True when chips come from the business owner's saved keywords; false when using category fallback. */
  isOwnerConfigured: boolean;
}

/** Per-category keyword sets. */
const CATEGORY_KEYWORDS: Record<string, ReviewKeyword[]> = {
  furniture: [
    { label: 'Comfortable', sentiment: 'positive' },
    { label: 'Sturdy build', sentiment: 'positive' },
    { label: 'Good finish', sentiment: 'positive' },
    { label: 'Nice design', sentiment: 'positive' },
    { label: 'Value for money', sentiment: 'positive' },
    { label: 'Helpful staff', sentiment: 'positive' },
    { label: 'Prompt delivery', sentiment: 'positive' },
    { label: 'Average quality', sentiment: 'neutral' },
    { label: 'Pricey', sentiment: 'neutral' },
    { label: 'Delayed delivery', sentiment: 'negative' },
    { label: 'Poor finish', sentiment: 'negative' },
    { label: 'Not as described', sentiment: 'negative' },
    { label: 'Unhelpful staff', sentiment: 'negative' },
  ],

  'restaurants-cafes': [
    { label: 'Tasty food', sentiment: 'positive' },
    { label: 'Fresh ingredients', sentiment: 'positive' },
    { label: 'Friendly service', sentiment: 'positive' },
    { label: 'Great ambience', sentiment: 'positive' },
    { label: 'Good presentation', sentiment: 'positive' },
    { label: 'Hygienic kitchen', sentiment: 'positive' },
    { label: 'Average taste', sentiment: 'neutral' },
    { label: 'Bit pricey', sentiment: 'neutral' },
    { label: 'Long wait', sentiment: 'negative' },
    { label: 'Cold food', sentiment: 'negative' },
    { label: 'Rude staff', sentiment: 'negative' },
    { label: 'Unhygienic', sentiment: 'negative' },
  ],

  salons: [
    { label: 'Skilled stylist', sentiment: 'positive' },
    { label: 'Clean & hygienic', sentiment: 'positive' },
    { label: 'Relaxing experience', sentiment: 'positive' },
    { label: 'Great results', sentiment: 'positive' },
    { label: 'Premium products', sentiment: 'positive' },
    { label: 'Friendly staff', sentiment: 'positive' },
    { label: 'Average results', sentiment: 'neutral' },
    { label: 'Long wait', sentiment: 'negative' },
    { label: 'Uneven cut', sentiment: 'negative' },
    { label: 'Overpriced', sentiment: 'negative' },
    { label: 'Rushed service', sentiment: 'negative' },
  ],

  retail: [
    { label: 'Wide variety', sentiment: 'positive' },
    { label: 'Good fit', sentiment: 'positive' },
    { label: 'Soft fabric', sentiment: 'positive' },
    { label: 'Stylish design', sentiment: 'positive' },
    { label: 'Fair price', sentiment: 'positive' },
    { label: 'Knowledgeable staff', sentiment: 'positive' },
    { label: 'Easy exchange', sentiment: 'positive' },
    { label: 'Average quality', sentiment: 'neutral' },
    { label: 'Limited stock', sentiment: 'neutral' },
    { label: 'Size issue', sentiment: 'negative' },
    { label: 'Overpriced', sentiment: 'negative' },
    { label: 'Poor packaging', sentiment: 'negative' },
    { label: 'Unhelpful staff', sentiment: 'negative' },
  ],

  'professional-services': [
    { label: 'Expert advice', sentiment: 'positive' },
    { label: 'Timely delivery', sentiment: 'positive' },
    { label: 'Clear communication', sentiment: 'positive' },
    { label: 'Transparent pricing', sentiment: 'positive' },
    { label: 'Professional approach', sentiment: 'positive' },
    { label: 'Average service', sentiment: 'neutral' },
    { label: 'Bit expensive', sentiment: 'neutral' },
    { label: 'Delayed delivery', sentiment: 'negative' },
    { label: 'Poor communication', sentiment: 'negative' },
    { label: 'Billing issues', sentiment: 'negative' },
  ],
};

/** Generic fallback used when category doesn't match any known id. */
const GENERIC_KEYWORDS: ReviewKeyword[] = [
  { label: 'Friendly staff', sentiment: 'positive' },
  { label: 'Good value', sentiment: 'positive' },
  { label: 'Would recommend', sentiment: 'positive' },
  { label: 'Clean & tidy', sentiment: 'positive' },
  { label: 'Quick service', sentiment: 'positive' },
  { label: 'Average experience', sentiment: 'neutral' },
  { label: 'Bit pricey', sentiment: 'neutral' },
  { label: 'Long wait', sentiment: 'negative' },
  { label: 'Poor service', sentiment: 'negative' },
  { label: 'Not worth it', sentiment: 'negative' },
];

/**
 * Returns the keyword chip list appropriate for the given business category.
 * Falls back to the generic list for unknown categories.
 *
 * @param category - Business category string (e.g. "Furniture", "Retail")
 */
export function getKeywordsForCategory(category: string): ReviewKeyword[] {
  // Normalise the category string to a slug-like key
  const key = (category || '')
    .toLowerCase()
    .replace(/[&]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  return CATEGORY_KEYWORDS[key] ?? GENERIC_KEYWORDS;
}

/**
 * Normalises a raw keywords array into unique, trimmed, non-empty strings,
 * preserving the original order and casing of the first occurrence.
 */
export function normalizeKeywords(
  keywords?: unknown,
  maxLength = 60
): string[] {
  if (!Array.isArray(keywords)) return [];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of keywords) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxLength);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

/**
 * Resolves the keyword chips to display and allow for a business.
 * Uses the business owner's saved keywords whenever non-empty; otherwise
 * falls back to static category defaults for backward compatibility with
 * older businesses that have NULL or empty keywords.
 */
export function resolveReviewKeywords(
  businessKeywords: string[] | null | undefined,
  category: string
): ResolvedReviewKeywords {
  const ownerKeywords = normalizeKeywords(businessKeywords);
  if (ownerKeywords.length > 0) {
    return {
      chips: ownerKeywords.map((label) => ({ label, sentiment: 'positive' })),
      isOwnerConfigured: true,
    };
  }

  return {
    chips: getKeywordsForCategory(category),
    isOwnerConfigured: false,
  };
}

/**
 * Filters customer-selected keywords against the business's allowed keyword list,
 * matching case-insensitively and returning canonical labels in selection order.
 */
export function filterAllowedKeywords(
  selectedKeywords: unknown,
  allowedKeywords: string[],
  maxItems = 10
): string[] {
  const normalizedAllowed = normalizeKeywords(allowedKeywords);
  if (normalizedAllowed.length === 0) return [];

  const allowedByLower = new Map<string, string>();
  for (const kw of normalizedAllowed) {
    allowedByLower.set(kw.toLowerCase(), kw);
  }

  const normalizedSelected = normalizeKeywords(selectedKeywords);
  const filtered: string[] = [];

  for (const item of normalizedSelected) {
    const canonical = allowedByLower.get(item.toLowerCase());
    if (canonical) {
      filtered.push(canonical);
      if (filtered.length >= maxItems) break;
    }
  }

  return filtered;
}
