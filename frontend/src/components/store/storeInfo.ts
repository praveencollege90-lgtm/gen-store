import {
  Bath,
  Cookie,
  CupSoda,
  LucideIcon,
  Package,
  Snowflake,
  SprayCan,
  Wheat,
} from 'lucide-react';

// Placeholder store details. Replace with the real ones before launch.
export const STORE = {
  name: 'Rangar GenStore',
  email: 'hello@rangargenstore.in',
  phone: '+91 98765 43210',
  phoneHref: 'tel:+919876543210',
  whatsappHref: 'https://wa.me/919876543210',
  address: '14 Station Road, Civil Lines, Jaipur, Rajasthan 302006',
  hours: 'Mon–Sun, 7:00 am – 10:00 pm',
  freeDeliveryOver: 499, // for banners; backend/utils/pricing.js decides what is charged
  promoCode: 'FRESH10',
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Grocery: Wheat,
  Snacks: Cookie,
  Drinks: CupSoda,
  'Household Items': SprayCan,
  'Personal Care': Bath,
  'Frozen Foods': Snowflake,
};

const CATEGORY_TINTS: Record<string, string> = {
  Grocery: '#f4ecd9',
  Snacks: '#fbe6d4',
  Drinks: '#e2efe6',
  'Household Items': '#e5ecf2',
  'Personal Care': '#f3e4ea',
  'Frozen Foods': '#e3eef3',
};

export const categoryIcon = (category: string): LucideIcon => CATEGORY_ICONS[category] ?? Package;
export const categoryTint = (category: string) => CATEGORY_TINTS[category] ?? '#f0f7f2';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&q=75`;
const CATEGORY_IMAGES: Record<string, string> = {
  Grocery: photo('1586201375761-83865001e31c'),
  Snacks: photo('1599599810769-bcde5a160d32'),
  Drinks: photo('1600271886742-f049cd451bba'),
  'Household Items': photo('1610557892470-55d9e80c0bce'),
  'Personal Care': photo('1607613009820-a29f7bb81c04'),
  'Frozen Foods': photo('1563565375-f3fdfdbefa83'),
};

/** Photo for a category tile. Categories added later have none. */
export const categoryImage = (category: string): string | undefined => CATEGORY_IMAGES[category];

/** Path to the listing page filtered to one category. */
export const categoryHref = (category: string) =>
  `/products?category=${encodeURIComponent(category)}`;
