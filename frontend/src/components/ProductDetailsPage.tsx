import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  Heart,
  Loader2,
  Minus,
  PackageSearch,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBasket,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useWishlist } from '../context/WishlistContext';
import { useAddToCart } from '../hooks/useAddToCart';
import { useLoad } from '../hooks/useLoad';
import { api, fetchProducts, toProduct } from '../lib/api';
import { discountPercent, formatPrice } from '../lib/format';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { stockStatus } from './shared/ProductCard';
import { Empty, LoadError, Page, PageSkeleton } from './store/Feedback';
import { ProductGrid } from './store/ProductGrid';
import { Reviews } from './store/Reviews';
import { Stars } from './store/Stars';
import { STORE, categoryHref } from './store/storeInfo';

const RECENT_KEY = 'rg-recently-viewed';

function useRecentlyViewed(currentId?: string) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    if (!currentId) return;
    let stored: string[] = [];
    try {
      stored = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch {
      stored = [];
    }
    setIds(stored.filter((id) => id !== currentId));
    const next = [currentId, ...stored.filter((id) => id !== currentId)].slice(0, 9);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  }, [currentId]);
  return ids;
}

export function ProductDetailsPage() {
  const { id } = useParams();
  const { add, pendingId } = useAddToCart();
  const { has, toggle } = useWishlist();
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const recentIds = useRecentlyViewed(id);

  const { data: product, error, status: httpStatus, loading, reload } = useLoad(
    () => api(`/products/${id}`).then((data) => toProduct(data.product)),
    [id]
  );
  const category = product?.category;
  const { data: sameCategory } = useLoad(
    async () => (category ? (await fetchProducts({ category, limit: 5 })).products : []),
    [category]
  );
  const { data: recent } = useLoad(async () => (await fetchProducts({ ids: recentIds })).products, [recentIds.join()]);

  // Reset the quantity when moving to another product.
  useEffect(() => setQuantity(1), [id]);

  if (httpStatus === 404)
    return (
      <Page>
        <Empty icon={PackageSearch} title="Product not found" text="This product may have been removed or the link is incorrect.">
          <Link to="/products" className="rg-btn rg-btn--primary">Back to products</Link>
        </Empty>
      </Page>
    );
  if (error) return <Page><LoadError message={error} onRetry={reload} /></Page>;
  // Also while moving from one product to another.
  if (!product || (loading && product.id !== id)) return <Page><PageSkeleton heights={[520]} /></Page>;

  const similarProducts = (sameCategory ?? []).filter((p) => p.id !== product.id).slice(0, 4);
  const recentProducts = recentIds
    .flatMap((rid) => recent?.find((p) => p.id === rid) ?? [])
    .slice(0, 4);

  const discount = discountPercent(product.price, product.originalPrice);
  const status = stockStatus(product.stock);
  const saved = has(product.id);
  const isAdding = pendingId === product.id;

  const handleAddToCart = async () => {
    const ok = await add(product, quantity);
    if (ok) setQuantity(1);
  };

  const incrementQuantity = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const handleWishlist = () => {
    const added = toggle(product.id);
    toast.success(added ? 'Saved to your wishlist' : 'Removed from your wishlist');
  };

  const handleZoomMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div className="rg-page">
      <div className="rg-container">
        <nav aria-label="Breadcrumb">
          <ol className="rg-crumbs">
            <li><Link to="/">Home</Link></li>
            <li aria-hidden="true"><ChevronRight /></li>
            <li><Link to="/products">Products</Link></li>
            <li aria-hidden="true"><ChevronRight /></li>
            <li><Link to={categoryHref(product.category)}>{product.category}</Link></li>
            <li aria-hidden="true"><ChevronRight /></li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="rg-pdp">
          {/* Gallery */}
          <div className="rg-gallery">
            <div
              className={`rg-gallery-main ${zoom ? 'is-zoomed' : ''}`}
              onMouseMove={handleZoomMove}
              onMouseLeave={() => setZoom(null)}
            >
              <ImageWithFallback
                src={product.image}
                alt={product.name}
                style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
              <div className="rg-product-badges">
                {discount > 0 && <span className="rg-tag rg-tag--sale">{discount}% OFF</span>}
                {product.featured && <span className="rg-tag rg-tag--green">Bestseller</span>}
              </div>
              <button
                type="button"
                className={`rg-fav ${saved ? 'is-on' : ''}`}
                onClick={handleWishlist}
                aria-pressed={saved}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Heart />
              </button>
            </div>
            <p className="rg-muted rg-small rg-hover-hint">
              Hover over the image to zoom
            </p>
          </div>

          {/* Info */}
          <div className="rg-pdp-info">
            <div>
              <Link to={categoryHref(product.category)} className="rg-tag rg-tag--green" style={{ textDecoration: 'none' }}>
                {product.category}
              </Link>
              <h1 className="rg-pdp-title">{product.name}</h1>
              <p className="rg-muted" style={{ margin: '6px 0 0' }}>
                {[product.brand, product.unit].filter(Boolean).join(' · ')}
              </p>
              {product.ratingCount > 0 && (
                <a href="#reviews" className="rg-pdp-rating">
                  <Stars rating={product.rating} count={product.ratingCount} size={16} />
                </a>
              )}
            </div>

            <div>
              <div className="rg-pdp-price">
                <span className="rg-price rg-price--lg">{formatPrice(product.price)}</span>
                {discount > 0 && (
                  <>
                    <span className="rg-price-was">MRP {formatPrice(product.originalPrice!)}</span>
                    <span className="rg-tag rg-tag--sale">
                      Save {formatPrice(product.originalPrice! - product.price)}
                    </span>
                  </>
                )}
              </div>
              <p className="rg-pdp-tax">Inclusive of all taxes</p>
              <span className={`rg-stock rg-stock--${status.tone}`} style={{ fontSize: '0.875rem' }}>
                {product.stock > 0 ? `${status.label} · ${product.stock} units available` : status.label}
              </span>
            </div>

            <hr className="rg-divider" />

            <div>
              <h2 className="rg-h3" style={{ marginBottom: 10 }}>Description</h2>
              <p className="rg-pdp-desc">{product.description}</p>
            </div>

            {/* Quantity + add to cart */}
            <div>
              <h2 className="rg-h3" style={{ marginBottom: 12 }} id="rg-qty-label">Quantity</h2>
              <div className="rg-buy">
                <div className="rg-qty" role="group" aria-labelledby="rg-qty-label">
                  <button
                    type="button"
                    onClick={decrementQuantity}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <Minus />
                  </button>
                  <output aria-live="polite">{quantity}</output>
                  <button
                    type="button"
                    onClick={incrementQuantity}
                    disabled={quantity >= product.stock}
                    aria-label="Increase quantity"
                  >
                    <Plus />
                  </button>
                </div>
                <button
                  type="button"
                  className="rg-btn rg-btn--primary rg-btn--lg"
                  onClick={handleAddToCart}
                  disabled={product.stock === 0 || isAdding}
                >
                  {isAdding ? <Loader2 className="animate-spin" /> : <ShoppingBasket />}
                  {product.stock === 0
                    ? 'Out of stock'
                    : isAdding
                    ? 'Adding…'
                    : `Add to cart · ${formatPrice(product.price * quantity)}`}
                </button>
                <button
                  type="button"
                  className={`rg-btn rg-btn--outline rg-btn--lg rg-btn--icon`}
                  onClick={handleWishlist}
                  aria-pressed={saved}
                  aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                  style={saved ? { color: 'var(--rg-red-600)', borderColor: 'var(--rg-red-600)' } : undefined}
                >
                  <Heart fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            <div className="rg-perks">
              <div className="rg-perk">
                <Truck />
                Fast delivery
                <small>Free over {formatPrice(STORE.freeDeliveryOver)}</small>
              </div>
              <div className="rg-perk">
                <ShieldCheck />
                Secure payment
                <small>Demo UPI, cards, COD</small>
              </div>
              <div className="rg-perk">
                <RotateCcw />
                Easy returns
                <small>Within 7 days</small>
              </div>
            </div>

            <dl className="rg-details-list">
              {product.brand && <div><dt>Brand</dt><dd>{product.brand}</dd></div>}
              {product.unit && <div><dt>Pack size</dt><dd>{product.unit}</dd></div>}
              <div><dt>Category</dt><dd>{product.category}</dd></div>
              <div><dt>Product code</dt><dd>RG-{product.id.padStart(4, '0')}</dd></div>
              <div><dt>Availability</dt><dd>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</dd></div>
            </dl>
          </div>
        </div>

        <Reviews product={product} onChange={reload} />

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <section className="rg-section" style={{ paddingBottom: 0 }} aria-labelledby="rg-similar">
            <div className="rg-section-head">
              <h2 id="rg-similar" className="rg-h2">Similar products</h2>
              <Link to={categoryHref(product.category)} className="rg-link">
                More {product.category.toLowerCase()} <ChevronRight size={16} />
              </Link>
            </div>
            <ProductGrid products={similarProducts} />
          </section>
        )}

        {recentProducts.length > 0 && (
          <section className="rg-section" style={{ paddingBottom: 0 }} aria-labelledby="rg-recent">
            <div className="rg-section-head">
              <h2 id="rg-recent" className="rg-h2">Recently viewed</h2>
            </div>
            <ProductGrid products={recentProducts} />
          </section>
        )}
      </div>
    </div>
  );
}
