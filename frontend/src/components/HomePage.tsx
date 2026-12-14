import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgePercent,
  Copy,
  Leaf,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  categories,
  countInCategory,
  getBestSellers,
  getNewArrivals,
  getSpecialOffers,
  getTrendingProducts,
  Product,
} from '../data/mockData';
import { formatPrice } from '../lib/format';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ProductGrid } from './store/ProductGrid';
import { STORE, categoryHref, categoryImage, categoryTint } from './store/storeInfo';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=80';

type ShelfKey = 'trending' | 'best' | 'new';

const SHELVES: Record<ShelfKey, { label: string; get: () => Product[] }> = {
  trending: { label: 'Trending', get: getTrendingProducts },
  best: { label: 'Best sellers', get: getBestSellers },
  new: { label: 'New arrivals', get: getNewArrivals },
};

export function HomePage() {
  const [shelf, setShelf] = useState<ShelfKey>('trending');
  // Always show two full rows: top up short collections with other products.
  const shelfList = SHELVES[shelf].get();
  const shelfProducts = [
    ...shelfList,
    ...getNewArrivals().filter((p) => !shelfList.includes(p)),
  ].slice(0, 8);
  const offers = getSpecialOffers().slice(0, 4);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(STORE.promoCode);
      toast.success(`Code ${STORE.promoCode} copied`);
    } catch {
      toast(`Your code: ${STORE.promoCode}`);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="rg-hero">
        <div className="rg-container">
          <div className="rg-hero-grid">
            <div className="rg-hero-main">
              <ImageWithFallback src={HERO_IMAGE} alt="" />
              <div className="rg-hero-content">
                <span className="rg-hero-kicker">
                  <Leaf /> Fresh stock, every morning
                </span>
                <h1 className="rg-hero-title">
                  Your daily essentials, <em>delivered fresh.</em>
                </h1>
                <p className="rg-hero-text">
                  Groceries, snacks, drinks and household needs from your neighbourhood store.
                  Honest prices, same-day delivery.
                </p>
                <div className="rg-hero-ctas">
                  <Link to="/products" className="rg-btn rg-btn--accent rg-btn--lg">
                    Start shopping <ArrowRight />
                  </Link>
                  <a href="#offers" className="rg-btn rg-btn--on-dark rg-btn--lg">
                    Today's offers
                  </a>
                </div>
                <div className="rg-hero-stats">
                  <div>
                    <strong>2,000+</strong>
                    <span>Happy families</span>
                  </div>
                  <div>
                    <strong>30 min</strong>
                    <span>Avg. delivery</span>
                  </div>
                  <div>
                    <strong>4.8★</strong>
                    <span>Customer rating</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rg-hero-side">
              <Link to={categoryHref('Snacks')} className="rg-promo rg-promo--amber">
                <ImageWithFallback src={categoryImage('Snacks')} alt="" />
                <div className="rg-promo-body">
                  <span className="rg-tag rg-tag--sale">Up to 20% off</span>
                  <p className="rg-promo-title">Snack time favourites</p>
                </div>
                <span className="rg-promo-cta">
                  Shop snacks <ArrowRight />
                </span>
              </Link>
              <Link to={categoryHref('Household Items')} className="rg-promo rg-promo--green">
                <ImageWithFallback src={categoryImage('Household Items')} alt="" />
                <div className="rg-promo-body">
                  <span className="rg-tag rg-tag--green">Eco picks</span>
                  <p className="rg-promo-title">Home care, the green way</p>
                </div>
                <span className="rg-promo-cta">
                  Shop household <ArrowRight />
                </span>
              </Link>
            </div>
          </div>

          <ul className="rg-trust" style={{ listStyle: 'none', padding: 0 }}>
            <li className="rg-trust-item">
              <span className="rg-trust-icon"><Truck /></span>
              <div>
                <strong>Free delivery</strong>
                <span>On orders over {formatPrice(STORE.freeDeliveryOver)}</span>
              </div>
            </li>
            <li className="rg-trust-item">
              <span className="rg-trust-icon"><Leaf /></span>
              <div>
                <strong>Fresh guarantee</strong>
                <span>Quality checked daily</span>
              </div>
            </li>
            <li className="rg-trust-item">
              <span className="rg-trust-icon"><RotateCcw /></span>
              <div>
                <strong>Easy returns</strong>
                <span>No-questions refunds</span>
              </div>
            </li>
            <li className="rg-trust-item">
              <span className="rg-trust-icon"><ShieldCheck /></span>
              <div>
                <strong>Secure payments</strong>
                <span>UPI, cards &amp; COD</span>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* Categories */}
      <section className="rg-section" aria-labelledby="rg-cats-title">
        <div className="rg-container">
          <div className="rg-section-head">
            <div>
              <span className="rg-eyebrow">Browse</span>
              <h2 id="rg-cats-title" className="rg-h2">Shop by category</h2>
            </div>
            <Link to="/products" className="rg-link">
              All products <ArrowRight size={16} />
            </Link>
          </div>
          <div className="rg-cats">
            {categories.map((category) => (
              <Link key={category} to={categoryHref(category)} className="rg-cat">
                <span className="rg-cat-img" style={{ ['--rg-cat-bg' as string]: categoryTint(category) }}>
                  <ImageWithFallback src={categoryImage(category)} alt="" loading="lazy" />
                </span>
                <span className="rg-cat-name">{category}</span>
                <span className="rg-cat-count">{countInCategory(category)} items</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending / Best sellers / New arrivals */}
      <section className="rg-section rg-section--white" aria-labelledby="rg-shelf-title">
        <div className="rg-container">
          <div className="rg-section-head" style={{ flexWrap: 'wrap' }}>
            <div>
              <span className="rg-eyebrow">Popular right now</span>
              <h2 id="rg-shelf-title" className="rg-h2">Picked for you</h2>
            </div>
            <div className="rg-tabs" role="tablist" aria-label="Product collections">
              {(Object.keys(SHELVES) as ShelfKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={shelf === key}
                  className={`rg-tab ${shelf === key ? 'is-active' : ''}`}
                  onClick={() => setShelf(key)}
                >
                  {SHELVES[key].label}
                </button>
              ))}
            </div>
          </div>
          <div role="tabpanel" aria-label={SHELVES[shelf].label}>
            <ProductGrid products={shelfProducts} />
          </div>
          <div style={{ textAlign: 'center', marginTop: 32 }}>
            <Link to="/products" className="rg-btn rg-btn--outline">
              View all products <ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Promo banner */}
      <section className="rg-section">
        <div className="rg-container">
          <div className="rg-banner">
            <div>
              <span className="rg-tag rg-tag--amber">
                <Sparkles size={12} /> Weekly offer
              </span>
              <h2>Get 10% off your first order</h2>
              <p>
                New here? Use the code below at checkout on orders over {formatPrice(STORE.freeDeliveryOver)}.
                Valid this week only.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                <span className="rg-code">
                  {STORE.promoCode}
                  <button
                    type="button"
                    className="rg-btn rg-btn--accent rg-btn--sm"
                    onClick={copyCode}
                    aria-label={`Copy code ${STORE.promoCode}`}
                  >
                    <Copy /> Copy
                  </button>
                </span>
                <Link to="/signup" className="rg-btn rg-btn--on-dark">
                  Create account
                </Link>
              </div>
            </div>
            <div className="rg-banner-imgs" aria-hidden="true">
              <ImageWithFallback src={categoryImage('Drinks')} alt="" loading="lazy" />
              <ImageWithFallback src={categoryImage('Grocery')} alt="" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* Special offers */}
      <section id="offers" className="rg-section" aria-labelledby="rg-offers-title" style={{ paddingTop: 0, scrollMarginTop: 140 }}>
        <div className="rg-container">
          <div className="rg-section-head">
            <div>
              <span className="rg-eyebrow" style={{ color: 'var(--rg-red-600)' }}>
                <BadgePercent size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Limited time
              </span>
              <h2 id="rg-offers-title" className="rg-h2">Special offers</h2>
            </div>
            <Link to="/products?sort=discount" className="rg-link">
              See all deals <ArrowRight size={16} />
            </Link>
          </div>
          <ProductGrid products={offers} />
        </div>
      </section>
    </div>
  );
}
