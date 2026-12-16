import { lazy, ReactNode, Suspense } from 'react';
import { BrowserRouter as Router, Link, Routes, Route } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CatalogueProvider } from './context/CatalogueContext';
import { WishlistProvider } from './context/WishlistContext';
import { StoreShell } from './components/store/StoreShell';
import { Empty, Page } from './components/store/Feedback';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { ProductListingPage } from './components/ProductListingPage';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderReceiptPage } from './components/OrderReceiptPage';
import { OrdersPage } from './components/OrdersPage';
import { WishlistPage } from './components/WishlistPage';
import { InfoPage } from './components/InfoPage';
import { Toaster } from './components/ui/sonner';
import { RequireLogin } from './components/RequireLogin';
import { LoadingSpinner } from './components/shared';

// Loaded only when opened, so shoppers don't download the admin charts.
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const ComponentShowcase = lazy(() =>
  import('./components/ComponentShowcase').then((m) => ({ default: m.ComponentShowcase }))
);

// Store pages get the header, footer and mobile cart bar.
const store = (page: ReactNode) => <StoreShell>{page}</StoreShell>;
const notFound = store(
  <Page>
    <Empty icon={Compass} title="Page not found" text="The link may be old or mistyped.">
      <Link to="/" className="rg-btn rg-btn--primary">Go to the home page</Link>
    </Empty>
  </Page>
);
const spinner = (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner />
  </div>
);

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CatalogueProvider>
          <CartProvider>
            <WishlistProvider>
              <Suspense fallback={spinner}>
                <Routes>
                  {/* Store pages */}
                  <Route path="/" element={store(<HomePage />)} />
                  <Route path="/products" element={store(<ProductListingPage />)} />
                  <Route path="/product/:id" element={store(<ProductDetailsPage />)} />
                  <Route path="/cart" element={store(<CartPage />)} />
                  <Route path="/wishlist" element={store(<WishlistPage />)} />
                  <Route path="/info/:slug" element={store(<InfoPage />)} />
                  <Route path="/checkout" element={store(<RequireLogin><CheckoutPage /></RequireLogin>)} />
                  <Route path="/orders" element={store(<RequireLogin><OrdersPage /></RequireLogin>)} />
                  <Route path="/order-receipt/:id" element={store(<RequireLogin><OrderReceiptPage /></RequireLogin>)} />

                  {/* Pages without the store header */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/admin/:section?" element={<RequireLogin admin><AdminDashboard /></RequireLogin>} />
                  <Route path="/showcase" element={<ComponentShowcase />} />
                  <Route path="*" element={notFound} />
                </Routes>
              </Suspense>
              <Toaster position="top-center" richColors={false} closeButton />
            </WishlistProvider>
          </CartProvider>
        </CatalogueProvider>
      </AuthProvider>
    </Router>
  );
}
