export interface BusinessProfile {
  id: string;
  ownerId?: string;
  name: string;
  slug: string;
  category: string;
  subcategory: string;
  productsServices: string[];
  keywords: string[];
  city: string;
  address: string;
  googleReviewUrl: string;
  createdAt: string;
  draftsCreated?: number;
  googleClicks?: number;
  /** null = not on a paid plan or plan expired */
  premiumPlanId?: string | null;
  /** ISO string of when Premium expires, or null for lifetime/no premium */
  premiumExpiresAt?: string | null;
  /** true = lifetime access, never expires */
  premiumLifetime?: boolean;
}

export interface PublicBusinessProfile {
  name: string;
  slug: string;
  category: string;
  subcategory: string;
  productsServices: string[];
  keywords: string[];
  city: string;
  address: string;
  googleReviewUrl: string;
}

export interface ReviewDraftForm {
  rating: number | null;
  selectedProduct: string;
  experienceText: string;
  language: 'en' | 'hi' | 'mr';
  draftText: string;
  isCustomized: boolean;
}

export const DEFAULT_BUSINESS: BusinessProfile = {
  id: 'sai-furniture-default',
  name: 'Sai Furniture',
  slug: 'sai-furniture',
  category: 'Furniture',
  subcategory: 'Living Room & Custom Woodwork',
  productsServices: [
    'Sofa set',
    'Custom wardrobe',
    'Dining table',
    'Solid wood bed',
    'TV unit',
    'Home delivery'
  ],
  keywords: ['Teak wood', 'Modern designs', 'Nashik furniture', 'Durable polish', 'Courteous staff'],
  city: 'Nashik, Maharashtra',
  address: 'College Road, Near Godavari River, Nashik, Maharashtra 422005',
  googleReviewUrl: 'https://maps.app.goo.gl/sample-sai-furniture',
  createdAt: '2025-01-01T00:00:00.000Z',
  draftsCreated: 0,
  googleClicks: 0,
};

export const DEFAULT_PUBLIC_BUSINESS: PublicBusinessProfile = {
  name: 'Sai Furniture',
  slug: 'sai-furniture',
  category: 'Furniture',
  subcategory: 'Living Room & Custom Woodwork',
  productsServices: [
    'Sofa set',
    'Custom wardrobe',
    'Dining table',
    'Solid wood bed',
    'TV unit',
    'Home delivery'
  ],
  keywords: ['Teak wood', 'Modern designs', 'Nashik furniture', 'Durable polish', 'Courteous staff'],
  city: 'Nashik, Maharashtra',
  address: 'College Road, Near Godavari River, Nashik, Maharashtra 422005',
  googleReviewUrl: 'https://maps.app.goo.gl/sample-sai-furniture',
};
