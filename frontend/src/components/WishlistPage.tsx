import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useLoad } from '../hooks/useLoad';
import { fetchProducts } from '../lib/api';
import { LoadedGrid } from './store/ProductGrid';

/** Products the shopper saved with the heart button (stored in this browser). */
export function WishlistPage() {
  const { ids } = useWishlist();
  const result = useLoad(() => fetchProducts({ ids }), [ids.join()]);
  // Hearts removed on this page disappear at once, without waiting for the server.
  const saved = result.data?.products.filter((p) => ids.includes(p.id)) ?? [];
  const isEmpty = ids.length === 0 || (!result.loading && !result.error && saved.length === 0);

  return (
    <div className="rg-page">
      <div className="rg-container">
        <header style={{ marginBottom: 28 }}>
          <h1 className="rg-h1">My wishlist</h1>
          <p className="rg-muted" style={{ margin: '6px 0 0' }}>
            {saved.length > 0
              ? `${saved.length} saved ${saved.length === 1 ? 'item' : 'items'}`
              : 'Save products you love and find them here later.'}
          </p>
        </header>

        {isEmpty ? (
          <div className="rg-card rg-empty" style={{ maxWidth: 'none' }}>
            <div className="rg-empty-icon">
              <Heart />
            </div>
            <h2>Your wishlist is empty</h2>
            <p>Tap the heart on any product to save it here.</p>
            <div className="rg-empty-actions">
              <Link to="/products" className="rg-btn rg-btn--primary rg-btn--lg">
                Browse products
              </Link>
            </div>
          </div>
        ) : (
          <LoadedGrid result={{ ...result, data: result.data && { products: saved } }} placeholders={Math.min(ids.length, 8)} />
        )}
      </div>
    </div>
  );
}
