import { ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { StoreShell } from './components/store/StoreShell';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { ProductListingPage } from './components/ProductListingPage';
import { ProductDetailsPage } from './components/ProductDetailsPage';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderReceiptPage } from './components/OrderReceiptPage';
import { WishlistPage } from './components/WishlistPage';
import { AdminDashboard } from './components/AdminDashboard';
import { ComponentShowcase } from './components/ComponentShowcase';
import { Toaster } from './components/ui/sonner';
import { RequireAdmin } from './components/RequireAdmin';

// Store pages get the header, footer and mobile cart bar.
const store = (page: ReactNode) => <StoreShell>{page}</StoreShell>;

export default function App() {
  return (
    <CartProvider>
      <WishlistProvider>
        <Router>
          <Routes>
            {/* Store pages */}
            <Route path="/" element={store(<HomePage />)} />
            <Route path="/products" element={store(<ProductListingPage />)} />
            <Route path="/product/:id" element={store(<ProductDetailsPage />)} />
            <Route path="/cart" element={store(<CartPage />)} />
            <Route path="/checkout" element={store(<CheckoutPage />)} />
            <Route path="/order-receipt" element={store(<OrderReceiptPage />)} />
            <Route path="/wishlist" element={store(<WishlistPage />)} />

            {/* Component Showcase */}
            <Route path="/showcase" element={<ComponentShowcase />} />

            {/* Pages without the store header */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminDashboard />
                </RequireAdmin>
              }
            />
          </Routes>
          <Toaster position="top-center" richColors={false} closeButton />
        </Router>
      </WishlistProvider>
    </CartProvider>
  );
}
