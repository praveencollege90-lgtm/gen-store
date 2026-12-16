export interface Product {
  id: string;
  name: string;
  brand: string;
  unit: string;
  description: string;
  price: number;
  /** MRP before discount. When higher than `price`, the product is on offer. */
  originalPrice?: number;
  category: string;
  image: string;
  stock: number;
  featured: boolean;
  rating: number;
  ratingCount: number;
}

export interface Category {
  id: number;
  name: string;
  count: number;
}

export interface CartItem {
  cartId: number; // id of the row in the `cart` table
  id: string; // product id
  name: string;
  unit: string;
  image: string;
  category: string;
  price: number;
  stock: number;
  quantity: number;
}

/** Worked out by the server (backend/utils/pricing.js), never here. */
export interface Totals {
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  free_delivery_over: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string | null;
}

export const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentMethod = 'cod' | 'upi' | 'card';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export interface OrderSummary {
  id: number;
  date: string;
  status: OrderStatus;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  customer_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  pincode: string | null;
  item_count: number;
}

export interface Receipt {
  order_id: number;
  date: string;
  status: OrderStatus;
  customer: { name: string; email: string; phone: string | null };
  address: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  items: {
    product_id: number;
    name: string;
    unit: string | null;
    image: string | null;
    quantity: number;
    price: number;
    subtotal: number;
  }[];
  subtotal: number;
  discount: number;
  promo_code: string | null;
  delivery_fee: number;
  total_amount: number;
}

export interface Review {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  author: string;
}
