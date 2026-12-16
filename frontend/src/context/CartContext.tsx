import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../lib/api';
import { CartItem, Totals } from '../types';
import { useAuth } from './AuthContext';

// The cart lives on the server. This keeps one copy of it for the header,
// cart page and checkout, and reloads that copy after every change.

const PROMO_KEY = 'rg-promo';
const EMPTY: Totals = { subtotal: 0, discount: 0, delivery_fee: 0, total: 0, free_delivery_over: 499 };

interface CartState {
  cart: CartItem[];
  totals: Totals;
  promo: { code: string; description: string } | null;
}

interface CartContextType extends CartState {
  loading: boolean;
  error: string;
  count: number;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateQuantity: (item: CartItem, quantity: number) => Promise<void>;
  removeFromCart: (item: CartItem) => Promise<void>;
  /** Returns the reason when the code can't be used, otherwise null. */
  applyPromo: (code: string) => Promise<string | null>;
  removePromo: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const toCartItem = (row: any): CartItem => ({
  cartId: row.id,
  id: String(row.product_id),
  name: row.name,
  unit: row.unit || '',
  image: row.image || '',
  category: row.category_name || '',
  price: Number(row.price),
  stock: Number(row.stock),
  quantity: Number(row.quantity),
});

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, checking } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<CartState>({ cart: [], totals: EMPTY, promo: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latest = useRef(0); // ignore answers that arrive out of order

  const load = useCallback(async (): Promise<string | null> => {
    const request = ++latest.current;
    const code = sessionStorage.getItem(PROMO_KEY) || '';
    const data = await api(`/cart${code ? `?promo=${encodeURIComponent(code)}` : ''}`);
    if (request !== latest.current) return null;
    setState({ cart: data.items.map(toCartItem), totals: data.totals, promo: data.promo });
    setError('');
    return data.promo_error;
  }, []);

  const refresh = useCallback(async () => {
    try {
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    if (checking) return;
    if (userId) {
      setLoading(true);
      refresh();
    } else {
      latest.current++;
      sessionStorage.removeItem(PROMO_KEY);
      setState({ cart: [], totals: EMPTY, promo: null });
      setError('');
      setLoading(false);
    }
  }, [userId, checking, refresh]);

  // Changes something on the server, then shows the result even if it failed
  // (for example because the last one was sold a moment ago).
  const change = async (path: string, method: string, body?: unknown) => {
    try {
      await api(path, { method, body });
    } finally {
      await refresh();
    }
  };

  return (
    <CartContext.Provider
      value={{
        ...state,
        loading,
        error,
        count: state.cart.reduce((n, item) => n + item.quantity, 0),
        addToCart: (productId, quantity) => change('/cart/add', 'POST', { productId, quantity }),
        updateQuantity: (item, quantity) => change(`/cart/update/${item.cartId}`, 'PUT', { quantity }),
        removeFromCart: (item) => change(`/cart/remove/${item.cartId}`, 'DELETE'),
        applyPromo: async (code) => {
          sessionStorage.setItem(PROMO_KEY, code.trim());
          const problem = await load();
          if (problem) sessionStorage.removeItem(PROMO_KEY);
          return problem;
        },
        removePromo: async () => {
          sessionStorage.removeItem(PROMO_KEY);
          await refresh();
        },
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
