import { ReactNode, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ShoppingBasket } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/format';
import { Navbar } from '../Navbar';
import { Footer } from '../shared/Footer';

const PAGES_WITHOUT_FLOATING_CART = ['/cart', '/checkout', '/order-receipt'];

/** Header, page, footer and (on phones) a sticky cart bar. */
export function StoreShell({ children }: { children: ReactNode }) {
  const { getCartCount, getCartTotal } = useCart();
  const { pathname, hash } = useLocation();
  const count = getCartCount();
  const showFloatingCart = count > 0 && !PAGES_WITHOUT_FLOATING_CART.includes(pathname);

  // Scroll to the top on page change, or to #section when the link has one.
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return (
    <div className={`rg-app ${showFloatingCart ? 'rg-has-float-cart' : ''}`}>
      <a href="#main" className="rg-sr-only">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="rg-main">
        {children}
      </main>
      <Footer />

      {showFloatingCart && (
        <Link to="/cart" className="rg-float-cart" aria-label={`View cart: ${count} items, ${formatPrice(getCartTotal())}`}>
          <span className="rg-float-cart-icon">
            <ShoppingBasket />
            <span className="rg-count">{count}</span>
          </span>
          <span className="rg-float-cart-text">
            <small>{count} {count === 1 ? 'item' : 'items'}</small>
            <strong>{formatPrice(getCartTotal())}</strong>
          </span>
          <span className="rg-float-cart-cta">
            View cart <ArrowRight />
          </span>
        </Link>
      )}
    </div>
  );
}
