import { API_BASE } from '../config';
import { Product } from '../types';

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export const getToken = () => localStorage.getItem('token');

/** Sent on `window` when the server rejects the saved login. */
export const SESSION_EXPIRED = 'rg-session-expired';

/**
 * Calls the backend and returns the parsed JSON. Adds the login token and
 * throws ApiError, with a message fit to show, when anything goes wrong.
 */
export async function api<T = any>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: options.method || 'GET',
      headers: {
        ...(options.body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError("Can't reach the store right now. Please try again.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event(SESSION_EXPIRED));
    throw new ApiError(data.error || 'Something went wrong. Please try again.', res.status);
  }
  return data;
}

export const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';

/** A row from the products API, shaped for the pages. */
export const toProduct = (row: any): Product => ({
  id: String(row.id),
  name: row.name,
  brand: row.brand || '',
  unit: row.unit || '',
  description: row.description || '',
  price: Number(row.price),
  originalPrice: row.mrp ? Number(row.mrp) : undefined,
  category: row.category_name || '',
  image: row.image || '',
  stock: Number(row.stock),
  featured: Boolean(row.featured),
  rating: Number(row.rating_avg || 0),
  ratingCount: Number(row.rating_count || 0),
});

export interface ProductQuery {
  search?: string;
  category?: string;
  ids?: string[];
  in_stock?: boolean;
  low_stock?: boolean;
  on_offer?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function fetchProducts(query: ProductQuery = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) params.set(key, value.join(','));
    else if (value === true) params.set(key, '1');
    else if (value) params.set(key, String(value));
  }
  const data = await api(`/products?${params}`);
  return {
    products: (data.products as any[]).map(toProduct),
    total: data.total as number,
    page: data.page as number,
    pages: data.pages as number,
  };
}
