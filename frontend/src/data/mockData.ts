export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  /** Price before discount. When higher than `price`, the product is on offer. */
  originalPrice?: number;
  category: string;
  image: string;
  stock: number;
  featured?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  customerName: string;
  address: string;
  phone: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
}

export const categories = [
  'Grocery',
  'Snacks',
  'Drinks',
  'Household Items',
  'Personal Care',
  'Frozen Foods'
];

export const products: Product[] = [
  // Grocery
  {
    id: '1',
    name: 'Organic Brown Rice',
    description: 'Premium quality organic brown rice, rich in fiber and nutrients. Perfect for healthy meals.',
    price: 12.99,
    originalPrice: 15.99,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    stock: 45,
    featured: true
  },
  {
    id: '2',
    name: 'Whole Wheat Pasta',
    description: 'Delicious whole wheat pasta made from 100% durum wheat. Great source of protein.',
    price: 5.99,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1551462147-37bd3c7b8271?w=400',
    stock: 60,
    featured: true
  },
  {
    id: '3',
    name: 'Organic Honey',
    description: 'Pure organic honey from local beekeepers. Natural sweetener with health benefits.',
    price: 15.99,
    originalPrice: 19.99,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784833?w=400',
    stock: 30
  },
  {
    id: '4',
    name: 'Premium Olive Oil',
    description: 'Extra virgin olive oil, cold-pressed from the finest olives. Perfect for cooking.',
    price: 18.99,
    originalPrice: 24.99,
    category: 'Grocery',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400',
    stock: 25,
    featured: true
  },
  // Snacks
  {
    id: '5',
    name: 'Mixed Nuts Pack',
    description: 'A delicious mix of almonds, cashews, and walnuts. Great for healthy snacking.',
    price: 9.99,
    originalPrice: 12.99,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400',
    stock: 80,
    featured: true
  },
  {
    id: '6',
    name: 'Protein Granola Bars',
    description: 'High-protein granola bars with oats, nuts, and dried fruits. Perfect on-the-go snack.',
    price: 7.99,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1604881991720-f91add269bed?w=400',
    stock: 100
  },
  {
    id: '7',
    name: 'Potato Chips - Sea Salt',
    description: 'Crispy kettle-cooked potato chips with a touch of sea salt. Simply irresistible.',
    price: 4.99,
    originalPrice: 5.99,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400',
    stock: 75,
    featured: true
  },
  {
    id: '8',
    name: 'Chocolate Cookies',
    description: 'Soft-baked chocolate chip cookies made with real chocolate chunks.',
    price: 6.99,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400',
    stock: 50
  },
  // Drinks
  {
    id: '9',
    name: 'Cold Brew Coffee',
    description: 'Smooth and rich cold brew coffee, ready to drink. No added sugar.',
    price: 4.49,
    originalPrice: 5.49,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400',
    stock: 90,
    featured: true
  },
  {
    id: '10',
    name: 'Fresh Orange Juice',
    description: '100% pure orange juice with no added preservatives. Freshly squeezed flavor.',
    price: 5.99,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400',
    stock: 65
  },
  {
    id: '11',
    name: 'Green Tea - Organic',
    description: 'Premium organic green tea leaves. Rich in antioxidants.',
    price: 8.99,
    originalPrice: 10.99,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400',
    stock: 40
  },
  {
    id: '12',
    name: 'Sparkling Water - Lemon',
    description: 'Refreshing sparkling water with natural lemon flavor. Zero calories.',
    price: 3.99,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9d?w=400',
    stock: 120
  },
  // Household Items
  {
    id: '13',
    name: 'Eco Laundry Detergent',
    description: 'Plant-based laundry detergent that\'s tough on stains, gentle on clothes.',
    price: 14.99,
    originalPrice: 19.99,
    category: 'Household Items',
    image: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=400',
    stock: 55,
    featured: true
  },
  {
    id: '14',
    name: 'Dish Soap - Citrus',
    description: 'Powerful dish soap with fresh citrus scent. Cuts through grease easily.',
    price: 4.99,
    category: 'Household Items',
    image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400',
    stock: 70
  },
  {
    id: '15',
    name: 'Paper Towels - 6 Pack',
    description: 'Absorbent paper towels, perfect for spills and cleaning. 6 rolls per pack.',
    price: 11.99,
    originalPrice: 13.99,
    category: 'Household Items',
    image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400',
    stock: 85
  },
  // Personal Care
  {
    id: '16',
    name: 'Natural Shampoo',
    description: 'Sulfate-free natural shampoo with essential oils. Suitable for all hair types.',
    price: 12.99,
    category: 'Personal Care',
    image: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400',
    stock: 45
  },
  {
    id: '17',
    name: 'Organic Body Lotion',
    description: 'Deeply moisturizing body lotion made with organic ingredients.',
    price: 16.99,
    originalPrice: 21.99,
    category: 'Personal Care',
    image: 'https://images.unsplash.com/photo-1556228852-80a5a1ab4e5e?w=400',
    stock: 35
  },
  {
    id: '18',
    name: 'Bamboo Toothbrush Set',
    description: 'Eco-friendly bamboo toothbrushes. Set of 4. Biodegradable and sustainable.',
    price: 9.99,
    originalPrice: 12.49,
    category: 'Personal Care',
    image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400',
    stock: 95
  },
  // Frozen Foods
  {
    id: '19',
    name: 'Frozen Mixed Vegetables',
    description: 'Flash-frozen mixed vegetables to lock in freshness and nutrients.',
    price: 6.99,
    category: 'Frozen Foods',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400',
    stock: 110
  },
  {
    id: '20',
    name: 'Vanilla Ice Cream',
    description: 'Creamy premium vanilla ice cream made with real vanilla beans.',
    price: 7.99,
    originalPrice: 9.99,
    category: 'Frozen Foods',
    image: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400',
    stock: 50
  }
];

// ---------------------------------------------------------------------------
// Merchandising helpers for the storefront. The API has no sales or "new"
// data yet, so these are derived from the fields the catalogue already has.
// ---------------------------------------------------------------------------

/** Featured products. */
export const getTrendingProducts = () => products.filter((p) => p.featured);

/** Lowest remaining stock first: a stand-in for "sells fastest". */
export const getBestSellers = () =>
  [...products].filter((p) => p.stock > 0).sort((a, b) => a.stock - b.stock);

/** Highest id first: the most recently added products. */
export const getNewArrivals = () =>
  [...products].sort((a, b) => Number(b.id) - Number(a.id));

/** Products with an original price, biggest discount first. */
export const getSpecialOffers = () =>
  products
    .filter((p) => p.originalPrice && p.originalPrice > p.price)
    .sort(
      (a, b) =>
        (b.originalPrice! - b.price) / b.originalPrice! -
        (a.originalPrice! - a.price) / a.originalPrice!
    );

/** Number of products in a category. */
export const countInCategory = (category: string) =>
  products.filter((p) => p.category === category).length;
