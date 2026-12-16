import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Heart,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  Percent,
  Phone,
  Search,
  ShoppingBag,
  ShoppingBasket,
  Store,
  Truck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useCatalogue } from '../context/CatalogueContext';
import { Logo } from './store/Logo';
import { STORE, categoryHref, categoryIcon } from './store/storeInfo';
import { formatPrice } from '../lib/format';

function SearchForm({ id, autoFocus }: { id: string; autoFocus?: boolean }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <form onSubmit={handleSearch} className="rg-search" role="search">
      <label htmlFor={id} className="rg-sr-only">
        Search products
      </label>
      <Search />
      <input
        id={id}
        type="search"
        placeholder="Search rice, snacks, shampoo…"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        autoFocus={autoFocus}
        autoComplete="off"
      />
      <button type="submit" aria-label="Search">
        <Search />
      </button>
    </form>
  );
}

export function Navbar() {
  const { count: cartCount, totals } = useCart();
  const { categories } = useCatalogue();
  const { ids: wishlistIds } = useWishlist();
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const activeCategory = location.pathname === '/products' ? searchParams.get('category') : null;
  const firstName = user?.name?.split(' ')[0];

  // Close menus on navigation.
  useEffect(() => {
    setMobileMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll while the drawer is open; close it with Escape.
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileMenuOpen]);

  // Close the account menu on outside click.
  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [accountOpen]);

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <div className="rg-announce">
        <div className="rg-container">
          <p className="rg-announce-msg">
            <Truck aria-hidden="true" />
            <span>
              Free delivery on orders over <strong>{formatPrice(STORE.freeDeliveryOver)}</strong>
            </span>
          </p>
          <div className="rg-announce-side">
            <a href={STORE.phoneHref}>{STORE.phone}</a>
            <span>{STORE.hours}</span>
            <Link to="/info/faq">Help</Link>
          </div>
        </div>
      </div>

      <header className={`rg-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="rg-container">
          <div className="rg-header-row">
            <button
              type="button"
              className="rg-icon-btn rg-hide-desktop"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="rg-mobile-menu"
            >
              <Menu />
            </button>

            <Logo />

            <div className="rg-search-wrap rg-hide-mobile" style={{ flex: 1, justifyContent: 'center' }}>
              <SearchForm id="rg-search-desktop" />
            </div>

            <nav className="rg-header-actions" aria-label="Account and cart">
              <Link
                to="/wishlist"
                className="rg-icon-btn"
                aria-label={`Wishlist, ${wishlistIds.length} items`}
                title="Wishlist"
              >
                <Heart />
                {wishlistIds.length > 0 && (
                  <span className="rg-count" aria-hidden="true">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              {isLoggedIn ? (
                <div className="rg-menu rg-hide-mobile" ref={accountRef}>
                  <button
                    type="button"
                    className="rg-account-btn"
                    onClick={() => setAccountOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={accountOpen}
                  >
                    <span className="rg-avatar">
                      {firstName ? firstName[0].toUpperCase() : <User />}
                    </span>
                    {firstName ? `Hi, ${firstName}` : 'Account'}
                  </button>
                  {accountOpen && (
                    <div className="rg-menu-panel" role="menu">
                      <div className="rg-menu-head">
                        <strong>{user?.name || 'My account'}</strong>
                        {user?.email && <span>{user.email}</span>}
                      </div>
                      <Link to="/orders" className="rg-menu-item" role="menuitem">
                        <Package /> My orders
                      </Link>
                      <Link to="/cart" className="rg-menu-item" role="menuitem">
                        <ShoppingBag /> My cart
                      </Link>
                      <Link to="/wishlist" className="rg-menu-item" role="menuitem">
                        <Heart /> Wishlist
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" className="rg-menu-item" role="menuitem">
                          <LayoutDashboard /> Admin dashboard
                        </Link>
                      )}
                      <button type="button" className="rg-menu-item" role="menuitem" onClick={handleLogout}>
                        <LogOut /> Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="rg-account-btn rg-hide-mobile">
                  <span className="rg-avatar">
                    <User />
                  </span>
                  Login
                </Link>
              )}

              <Link
                to="/cart"
                className="rg-cart-pill rg-hide-mobile"
                aria-label={`Cart, ${cartCount} items`}
              >
                <ShoppingBasket />
                <span>Cart</span>
                <span className="rg-cart-pill-count">{cartCount}</span>
              </Link>

              <Link
                to="/cart"
                className="rg-icon-btn rg-hide-desktop"
                aria-label={`Cart, ${cartCount} items`}
              >
                <ShoppingBasket />
                {cartCount > 0 && (
                  <span className="rg-count" aria-hidden="true">
                    {cartCount}
                  </span>
                )}
              </Link>
            </nav>
          </div>

          <div className="rg-search-mobile">
            <SearchForm id="rg-search-mobile" />
          </div>
        </div>

        <nav className="rg-catnav" aria-label="Categories">
          <div className="rg-container">
            <ul className="rg-catnav-list">
              <li>
                <NavLink
                  to="/products"
                  end
                  className={() =>
                    `rg-catnav-link ${location.pathname === '/products' && !activeCategory ? 'is-active' : ''}`
                  }
                >
                  <Store /> All products
                </NavLink>
              </li>
              {categories.map(({ name: category }) => {
                const Icon = categoryIcon(category);
                return (
                  <li key={category}>
                    <Link
                      to={categoryHref(category)}
                      className={`rg-catnav-link ${activeCategory === category ? 'is-active' : ''}`}
                      aria-current={activeCategory === category ? 'page' : undefined}
                    >
                      <Icon /> {category}
                    </Link>
                  </li>
                );
              })}
              <li className="rg-catnav-spacer" aria-hidden="true" />
              <li>
                <Link to="/#offers" className="rg-catnav-link rg-catnav-link--offer">
                  <Percent /> Offers
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </header>

      {mobileMenuOpen && (
        <>
          <div className="rg-drawer-backdrop" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
          <aside id="rg-mobile-menu" className="rg-drawer" aria-label="Menu" role="dialog" aria-modal="true">
            <div className="rg-drawer-head">
              <Logo showTagline={false} />
              <button
                type="button"
                className="rg-icon-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                autoFocus
              >
                <X />
              </button>
            </div>

            <div className="rg-drawer-body">
              <Link to="/" className={`rg-drawer-link ${location.pathname === '/' ? 'is-active' : ''}`}>
                <Home /> Home
              </Link>
              <Link
                to="/products"
                className={`rg-drawer-link ${location.pathname === '/products' && !activeCategory ? 'is-active' : ''}`}
              >
                <Store /> All products
              </Link>
              <Link to="/#offers" className="rg-drawer-link">
                <Percent /> Offers
              </Link>
              <Link to="/cart" className="rg-drawer-link">
                <ShoppingBasket /> Cart
                {cartCount > 0 && <span className="rg-drawer-badge">{cartCount}</span>}
              </Link>
              <Link to="/wishlist" className="rg-drawer-link">
                <Heart /> Wishlist
                {wishlistIds.length > 0 && <span className="rg-drawer-badge">{wishlistIds.length}</span>}
              </Link>

              <p className="rg-drawer-label">Shop by category</p>
              {categories.map(({ name: category }) => {
                const Icon = categoryIcon(category);
                return (
                  <Link
                    key={category}
                    to={categoryHref(category)}
                    className={`rg-drawer-link ${activeCategory === category ? 'is-active' : ''}`}
                  >
                    <Icon /> {category}
                  </Link>
                );
              })}

              <p className="rg-drawer-label">Account</p>
              {isLoggedIn ? (
                <>
                  <Link to="/orders" className="rg-drawer-link">
                    <Package /> My orders
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="rg-drawer-link">
                      <LayoutDashboard /> Admin dashboard
                    </Link>
                  )}
                  <button type="button" className="rg-drawer-link" onClick={handleLogout}>
                    <LogOut /> Log out{firstName ? ` (${firstName})` : ''}
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="rg-drawer-link">
                    <LogIn /> Login
                  </Link>
                  <Link to="/signup" className="rg-drawer-link">
                    <UserPlus /> Create account
                  </Link>
                </>
              )}
            </div>

            <div className="rg-drawer-foot">
              <a href={STORE.phoneHref} className="rg-btn rg-btn--soft rg-btn--block">
                <Phone /> Call {STORE.phone}
              </a>
              {cartCount > 0 && (
                <Link to="/cart" className="rg-btn rg-btn--primary rg-btn--block">
                  View cart · {formatPrice(totals.subtotal)}
                </Link>
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
