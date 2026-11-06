export interface CategoryConfig {
  id: string;
  name: string;
  subcategories: string[];
  suggestedProducts: string[];
  suggestedKeywords: string[];
}

export const BUSINESS_CATEGORIES: CategoryConfig[] = [
  {
    id: 'furniture',
    name: 'Furniture',
    subcategories: [
      'Living Room Furniture',
      'Bedroom & Mattresses',
      'Modular Kitchens & Dining',
      'Office & Workspace Ergonomics',
      'Custom Woodwork & Teak Artisans',
      'Outdoor & Patio'
    ],
    suggestedProducts: ['Sofa set', 'Dining table', 'Custom wardrobe', 'Solid teak bed', 'Study desk', 'Recliner'],
    suggestedKeywords: ['Teak wood', 'Solid finish', 'Durable craftsmanship', 'Modern design', 'Comfortable seating', 'Prompt delivery']
  },
  {
    id: 'restaurants-cafes',
    name: 'Restaurants & Cafés',
    subcategories: [
      'Casual Café & Coffee Bar',
      'Fine Dining',
      'Bakery & Artisanal Patisserie',
      'Family Restaurant & Thali',
      'Fast Casual & Burgers',
      'Street Food & Chaat',
      'Cloud Kitchen'
    ],
    suggestedProducts: ['Filter Coffee', 'Special Thali', 'Wood-fired Pizza', 'Paneer Tikka', 'Cheesecake', 'Cold Brew'],
    suggestedKeywords: ['Cozy ambience', 'Authentic taste', 'Fresh ingredients', 'Quick service', 'Hygienic kitchen', 'Great presentation']
  },
  {
    id: 'salons',
    name: 'Salons',
    subcategories: [
      'Hair Styling & Hair Spa',
      'Bridal Makeup & Grooming',
      'Nail Studio & Nail Art',
      'Skin Care & Facials',
      'Men’s Barbering & Beard Spa',
      'Full Body Wellness & Spa'
    ],
    suggestedProducts: ['Haircut & styling', 'Keratin treatment', 'Hydra facial', 'Gel nail extensions', 'Beard trim & shave', 'Pedicure'],
    suggestedKeywords: ['Experienced stylists', 'Relaxing ambiance', 'Clean tools', 'Personalized consultation', 'Premium products']
  },
  {
    id: 'gym',
    name: 'Gym',
    subcategories: [
      'Gym & Fitness Centre',
      'Strength Training & Bodybuilding',
      'Personal Training',
      'Functional Fitness & Cross Training',
      'Yoga & Pilates',
      'Zumba & Group Fitness'
    ],
    suggestedProducts: ['Gym membership', 'Personal training', 'Strength training', 'Cardio training', 'Group fitness classes', 'Fitness assessment'],
    suggestedKeywords: ['Fitness equipment', 'Trainer guidance', 'Workout space', 'Cleanliness', 'Class variety', 'Membership options']
  },
  {
    id: 'retail',
    name: 'Retail',
    subcategories: [
      'Clothing & Ethnic Apparel',
      'Electronics & Mobile Accessories',
      'Jewelry & Precious Ornaments',
      'Footwear & Leather Goods',
      'Grocery & Organic Produce',
      'Books & Stationery Gifts'
    ],
    suggestedProducts: ['Ethnic wear', 'Smartwatch', 'Leather wallet', 'Gold earrings', 'Casual sneakers', 'Organic teas'],
    suggestedKeywords: ['Wide collection', 'Fair pricing', 'Latest fashion', 'Knowledgeable staff', 'Easy exchange', 'Authentic quality']
  },
  {
    id: 'professional-services',
    name: 'Professional Services',
    subcategories: [
      'Interior Design & Architecture',
      'Chartered Accountant & Tax Advisory',
      'Legal & Corporate Consultancy',
      'Dental Clinic & Orthodontics',
      'Photography & Cinematography',
      'Digital Marketing & Branding'
    ],
    suggestedProducts: ['Interior 3D consultation', 'Tax filing & audit', 'Dental checkup & cleaning', 'Event photography', 'Brand identity design'],
    suggestedKeywords: ['Professional expertise', 'Timely delivery', 'Clear communication', 'Transparent pricing', 'Attentive care']
  }
];

export function getCategoryByName(name: string): CategoryConfig | undefined {
  return BUSINESS_CATEGORIES.find(c => c.name.toLowerCase() === name.toLowerCase());
}
