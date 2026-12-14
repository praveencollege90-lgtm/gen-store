import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner@2.0.3';
import { API_BASE } from '../config';
import { useCart } from '../context/CartContext';
import { Product } from '../data/mockData';

/**
 * Adds a product to the logged-in user's cart on the server (POST /cart/add),
 * then mirrors it into the local cart context that checkout reads.
 * This is the flow the product listing page already used; every "Add to
 * cart" button now goes through it so the cart page always shows the item.
 */
export function useAddToCart() {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const add = async (product: Product, quantity = 1): Promise<boolean> => {
    const token = localStorage.getItem('token');

    if (!token) {
      toast.error('Please login to add items to cart', {
        action: { label: 'Login', onClick: () => navigate('/login') },
      });
      return false;
    }

    setPendingId(product.id);
    try {
      const res = await fetch(`${API_BASE}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product.id, quantity }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || 'Failed to add to cart');
        return false;
      }

      for (let i = 0; i < quantity; i++) addToCart(product);

      toast.success(
        quantity > 1 ? `${quantity} × ${product.name} added to cart` : `${product.name} added to cart`
      );
      return true;
    } catch (error) {
      console.error(error);
      toast.error('Server error. Please try again.');
      return false;
    } finally {
      setPendingId(null);
    }
  };

  return { add, pendingId };
}
