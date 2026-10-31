/**
 * Static keyword chip definitions for the customer review flow.
 * Keyed by business category id (matches BUSINESS_CATEGORIES[*].id).
 * Each entry has positive, neutral, and negative options so the UI
 * can surface all sentiments — no preselection, no restriction.
 *
 * Fallback (generic) keywords are returned for unknown categories.
 * No AI call is ever made to generate these.
 */

export type KeywordSentiment = 'positive' | 'neutral' | 'negative';

export interface ReviewKeyword {
  label: string;
  sentiment: KeywordSentiment;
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
  const key = category
    .toLowerCase()
    .replace(/[&]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  return CATEGORY_KEYWORDS[key] ?? GENERIC_KEYWORDS;
}
