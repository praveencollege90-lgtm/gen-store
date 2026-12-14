import { Link } from "react-router-dom";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  Lock,
  LogIn,
  Minus,
  Plus,
  ShoppingBasket,
  Trash2,
  Truck,
} from "lucide-react";
import { formatPrice } from "../lib/format";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner@2.0.3";
import { API_BASE } from "../config";
import { products } from "../data/mockData";
import { useCart } from "../context/CartContext";

// One row of the server-side cart, shaped for this page.
interface CartRow {
  cartId: number; // id of the row in the `cart` table
  id: string; // product id
  name: string;
  image?: string;
  category?: string;
  price: number;
  stock: number;
  quantity: number;
}

export function CartPage() {
  const [cart, setCart] = useState<CartRow[]>([]);
  // Keep the header/checkout cart (local context) in step with server changes.
  const localCart = useCart();
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));
  const [busyId, setBusyId] = useState<number | null>(null);
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchCart = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const res = await fetch(`${API_BASE}/cart`, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to fetch cart");
        return;
      }
      // The API has no image or category yet, so take them from the catalogue.
      setCart(
        data.items.map((item: any) => {
          const product = products.find((p) => p.id === String(item.product_id));
          return {
            cartId: item.id,
            id: String(item.product_id),
            name: item.name,
            image: product?.image,
            category: product?.category,
            price: Number(item.price),
            stock: Number(item.stock),
            quantity: Number(item.quantity),
          };
        })
      );
    } catch {
      toast.error("Server not reachable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (item: CartRow, quantity: number) => {
    if (quantity < 1 || quantity > item.stock) return;
    setBusyId(item.cartId);
    await fetch(`${API_BASE}/cart/update/${item.cartId}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ quantity }),
    });
    localCart.updateQuantity(item.id, quantity);
    await fetchCart();
    setBusyId(null);
  };

  const removeFromCart = async (item: CartRow) => {
    setBusyId(item.cartId);
    await fetch(`${API_BASE}/cart/remove/${item.cartId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    localCart.removeFromCart(item.id);
    await fetchCart();
    setBusyId(null);
    toast.success(`${item.name} removed from cart`);
  };

  const getCartTotal = () =>
    cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const subtotal = getCartTotal();
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;
  const itemCount = cart.reduce((n, item) => n + item.quantity, 0);

  if (loading) {
    return (
      <div className="rg-page">
        <div className="rg-container">
          <div className="rg-skel" style={{ height: 40, width: 260, marginBottom: 28 }} />
          <div className="rg-two-col">
            <div className="rg-skel" style={{ height: 320, borderRadius: 18 }} />
            <div className="rg-skel" style={{ height: 320, borderRadius: 18 }} />
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="rg-page">
        <div className="rg-container">
          <div className="rg-empty">
            <div className="rg-empty-icon">
              <ShoppingBasket />
            </div>
            <h2>Your cart is empty</h2>
            <p>
              {isLoggedIn
                ? "Start adding products to your cart to see them here."
                : "Log in to see the items saved in your cart, or start browsing our products."}
            </p>
            <div className="rg-empty-actions">
              <Link to="/products" className="rg-btn rg-btn--primary rg-btn--lg">
                Browse products
              </Link>
              {!isLoggedIn && (
                <Link to="/login" className="rg-btn rg-btn--outline rg-btn--lg">
                  <LogIn /> Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rg-page">
      <div className="rg-container">
        <header style={{ marginBottom: 28 }}>
          <h1 className="rg-h1">Shopping cart</h1>
          <p className="rg-muted" style={{ margin: "6px 0 0" }}>
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </header>

        <div className="rg-two-col">
          {/* Cart Items */}
          <section className="rg-card rg-card-pad" aria-label="Cart items">
            {cart.map((item) => {
              const busy = busyId === item.cartId;
              return (
                <div key={item.id} className="rg-line" style={busy ? { opacity: 0.6 } : undefined}>
                  <Link to={`/product/${item.id}`} className="rg-line-img" tabIndex={-1} aria-hidden="true">
                    <ImageWithFallback src={item.image} alt="" />
                  </Link>

                  <div style={{ minWidth: 0 }}>
                    <div className="rg-line-top">
                      <div>
                        <Link to={`/product/${item.id}`} className="rg-line-name">
                          {item.name}
                        </Link>
                        <p className="rg-line-meta">{item.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item)}
                        className="rg-btn rg-btn--danger rg-btn--sm rg-btn--icon"
                        title="Remove from cart"
                        aria-label={`Remove ${item.name} from cart`}
                        disabled={busy}
                      >
                        <Trash2 />
                      </button>
                    </div>

                    <div className="rg-line-bottom">
                      <div className="rg-qty rg-qty--sm" role="group" aria-label={`Quantity of ${item.name}`}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item, item.quantity - 1)}
                          disabled={item.quantity <= 1 || busy}
                          aria-label="Decrease quantity"
                        >
                          <Minus />
                        </button>
                        <span aria-live="polite">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item, item.quantity + 1)}
                          disabled={item.quantity >= item.stock || busy}
                          aria-label="Increase quantity"
                        >
                          <Plus />
                        </button>
                      </div>

                      <div className="rg-line-total">
                        <strong>{formatPrice(item.price * item.quantity)}</strong>
                        <small>{formatPrice(item.price)} each</small>
                      </div>
                    </div>

                    {item.quantity >= item.stock && (
                      <p className="rg-stock rg-stock--low" style={{ marginTop: 10 }}>
                        Maximum available quantity reached
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--rg-border)" }}>
              <Link to="/products" className="rg-link">
                <ArrowLeft size={16} /> Continue shopping
              </Link>
            </div>
          </section>

          {/* Order Summary */}
          <aside className="rg-card rg-card-pad rg-sticky" aria-labelledby="rg-summary-title">
            <h2 id="rg-summary-title" className="rg-card-title">Order summary</h2>

            {subtotal < 50 ? (
              <div className="rg-note rg-note--info" style={{ display: "block", marginBottom: 20 }}>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Truck size={16} /> Add <strong>{formatPrice(50 - subtotal)}</strong> more to get free shipping!
                </span>
                <div className="rg-progress" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (subtotal / 50) * 100)}%` }} />
                </div>
              </div>
            ) : (
              <div className="rg-note rg-note--info" style={{ marginBottom: 20 }}>
                <Truck /> You've unlocked free shipping.
              </div>
            )}

            <dl className="rg-summary-rows">
              <div className="rg-summary-row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="rg-summary-row">
                <dt>Shipping</dt>
                <dd className={shipping === 0 ? "rg-free" : ""}>{shipping === 0 ? "FREE" : formatPrice(shipping)}</dd>
              </div>
              <div className="rg-summary-row">
                <dt>Tax (estimated)</dt>
                <dd>{formatPrice(tax)}</dd>
              </div>
              <div className="rg-summary-total">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <div style={{ display: "grid", gap: 10, marginTop: 24 }}>
              <Link to="/checkout" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block">
                Proceed to checkout <ArrowRight />
              </Link>
              <Link to="/products" className="rg-btn rg-btn--outline rg-btn--block">
                Continue shopping
              </Link>
            </div>

            {/* Promo Code */}
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--rg-border)" }}>
              <label htmlFor="rg-promo" className="rg-label" style={{ display: "block", marginBottom: 8 }}>
                Have a promo code?
              </label>
              <div className="rg-promo-code">
                <input id="rg-promo" type="text" placeholder="Enter code" className="rg-input" />
                <button type="button" className="rg-btn rg-btn--soft">
                  Apply
                </button>
              </div>
            </div>

            <p className="rg-secure" style={{ marginTop: 20 }}>
              <Lock /> Secure checkout · <Info /> Prices include all discounts
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
