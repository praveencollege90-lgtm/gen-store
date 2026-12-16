import { Link } from 'react-router-dom';
import { Heart, Loader2, ShoppingBasket } from 'lucide-react';
import { toast } from 'sonner';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Stars } from '../store/Stars';
import { useWishlist } from '../../context/WishlistContext';
import { discountPercent, formatPrice } from '../../lib/format';

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  stock: number;
  unit?: string;
  rating?: number;
  ratingCount?: number;
  isAdding?: boolean;
  onAddToCart?: () => void;
}

export const LOW_STOCK_LIMIT = 20;

/** Stock label and tone, shared by the card and the product page. */
export function stockStatus(stock: number) {
  if (stock === 0) return { tone: 'out', label: 'Out of stock' } as const;
  if (stock <= LOW_STOCK_LIMIT) return { tone: 'low', label: `Only ${stock} left` } as const;
  return { tone: 'in', label: 'In stock' } as const;
}

export function ProductCard({
  id,
  name,
  description,
  price,
  originalPrice,
  image,
  category,
  stock,
  unit,
  rating = 0,
  ratingCount = 0,
  isAdding,
  onAddToCart,
}: ProductCardProps) {
  const { has, toggle } = useWishlist();
  const isOutOfStock = stock === 0;
  const discount = discountPercent(price, originalPrice);
  const status = stockStatus(stock);
  const saved = has(id);

  const handleWishlist = () => {
    const added = toggle(id);
    toast.success(added ? `Saved ${name} to your wishlist` : `Removed ${name} from your wishlist`);
  };

  return (
    <article className={`rg-product ${isOutOfStock ? 'is-soldout' : ''}`}>
      <Link to={`/product/${id}`} className="rg-product-media" tabIndex={-1} aria-hidden="true">
        <ImageWithFallback src={image} alt="" loading="lazy" />
      </Link>

      <div className="rg-product-badges">
        {discount > 0 && <span className="rg-tag rg-tag--sale">{discount}% OFF</span>}
        {isOutOfStock && <span className="rg-tag rg-tag--muted">Sold out</span>}
      </div>

      <button
        type="button"
        className={`rg-fav ${saved ? 'is-on' : ''}`}
        onClick={handleWishlist}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      >
        <Heart />
      </button>

      <div className="rg-product-body">
        <span className="rg-product-cat">{category}</span>
        <Link to={`/product/${id}`} className="rg-product-name">
          {name}
        </Link>
        <div className="rg-product-meta">
          {unit && <span>{unit}</span>}
          {ratingCount > 0 && <Stars rating={rating} count={ratingCount} />}
        </div>
        <p className="rg-product-desc">{description}</p>

        <div className="rg-product-foot">
          <div className="rg-price-row">
            <span className="rg-price">{formatPrice(price)}</span>
            {discount > 0 && <span className="rg-price-was">{formatPrice(originalPrice!)}</span>}
          </div>
          <span className={`rg-stock rg-stock--${status.tone}`}>{status.label}</span>

          <div className="rg-product-add">
            <button
              type="button"
              className="rg-btn rg-btn--primary"
              onClick={onAddToCart}
              disabled={isOutOfStock || isAdding}
            >
              {isAdding ? <Loader2 className="animate-spin" /> : <ShoppingBasket />}
              {isOutOfStock ? 'Out of stock' : isAdding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
