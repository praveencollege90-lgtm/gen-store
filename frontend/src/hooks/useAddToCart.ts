import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { errorMessage } from '../lib/api';
import { Product } from '../types';

/** What every "Add to cart" button does, including asking guests to log in. */
export function useAddToCart() {
  const { isLoggedIn } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const add = async (product: Product, quantity = 1): Promise<boolean> => {
    if (!isLoggedIn) {
      const from = location.pathname + location.search;
      toast.error('Please log in to add items to your cart', {
        action: { label: 'Login', onClick: () => navigate('/login', { state: { from } }) },
      });
      return false;
    }
    setPendingId(product.id);
    try {
      await addToCart(product.id, quantity);
      toast.success(
        quantity > 1 ? `${quantity} × ${product.name} added to cart` : `${product.name} added to cart`
      );
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setPendingId(null);
    }
  };

  return { add, pendingId };
}
