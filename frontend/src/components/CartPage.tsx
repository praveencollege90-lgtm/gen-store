import { Link } from "react-router-dom";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  LogIn,
  Minus,
  Plus,
  ShoppingBasket,
  Trash2,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { errorMessage } from "../lib/api";
import { formatPrice } from "../lib/format";
import { CartItem } from "../types";
import { LoadError, Page } from "./store/Feedback";
import { OrderTotals } from "./store/OrderSummary";

function PromoCode() {
  const { promo, applyPromo, removePromo } = useCart();
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    try {
      const reason = await applyPromo(code);
      setProblem(reason ?? "");
      if (!reason) {
        toast.success("Promo code applied");
        setCode("");
      }
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (promo)
    return (
      <div className="rg-note rg-note--info" style={{ justifyContent: "space-between" }}>
        <span><strong>{promo.code}</strong> applied. {promo.description}.</span>
        <button type="button" className="rg-btn rg-btn--ghost rg-btn--sm" onClick={removePromo}>Remove</button>
      </div>
    );
  return (
    <form onSubmit={handleApply}>
      <label htmlFor="rg-promo" className="rg-label" style={{ display: "block", marginBottom: 8 }}>
        Have a promo code?
      </label>
      <div className="rg-promo-code">
        <input
          id="rg-promo"
          type="text"
          placeholder="Enter code"
          className="rg-input"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setProblem("");
          }}
          aria-describedby={problem ? "rg-promo-problem" : undefined}
          autoComplete="off"
        />
        <button type="submit" className="rg-btn rg-btn--soft" disabled={busy}>Apply</button>
      </div>
      {problem && <p id="rg-promo-problem" role="alert" className="rg-hint rg-hint--error" style={{ margin: "8px 0 0" }}>{problem}</p>}
    </form>
  );
}

export function CartPage() {
  const { cart, totals, loading, error, count, promo, refresh, ...actions } = useCart();
  const { isLoggedIn } = useAuth();
  const [busyId, setBusyId] = useState<number | null>(null);

  const run = async (item: CartItem, action: () => Promise<void>, done?: string) => {
    setBusyId(item.cartId);
    try {
      await action();
      if (done) toast.success(done);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };
  const updateQuantity = (item: CartItem, quantity: number) =>
    run(item, () => actions.updateQuantity(item, quantity));
  const removeFromCart = (item: CartItem) =>
    run(item, () => actions.removeFromCart(item), `${item.name} removed from cart`);

  const { subtotal, free_delivery_over: freeOver } = totals;
  const unavailable = cart.some((item) => item.quantity > item.stock);

  if (error && cart.length === 0) return <Page><LoadError message={error} onRetry={refresh} /></Page>;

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
                <Link to="/login" state={{ from: "/cart" }} className="rg-btn rg-btn--outline rg-btn--lg">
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
            {count} {count === 1 ? "item" : "items"} in your cart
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
                        <p className="rg-line-meta">{[item.unit, item.category].filter(Boolean).join(" · ")}</p>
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

                    {item.quantity > item.stock ? (
                      <p className="rg-stock rg-stock--out" style={{ marginTop: 10 }}>
                        {item.stock === 0 ? "Sold out. Please remove it to continue." : `Only ${item.stock} left. Please lower the quantity.`}
                      </p>
                    ) : item.quantity === item.stock && (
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

            {subtotal < freeOver ? (
              <div className="rg-note rg-note--info" style={{ display: "block", marginBottom: 20 }}>
                <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Truck size={16} /> Add <strong>{formatPrice(freeOver - subtotal)}</strong> more for free delivery
                </span>
                <div className="rg-progress" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (subtotal / freeOver) * 100)}%` }} />
                </div>
              </div>
            ) : (
              <div className="rg-note rg-note--info" style={{ marginBottom: 20 }}>
                <Truck /> You've unlocked free delivery.
              </div>
            )}

            <OrderTotals
              subtotal={subtotal}
              discount={totals.discount}
              promoCode={promo?.code}
              deliveryFee={totals.delivery_fee}
              total={totals.total}
            />

            <div style={{ display: "grid", gap: 10, marginTop: 24 }}>
              {unavailable ? (
                <button type="button" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block" disabled>
                  Update your cart to continue
                </button>
              ) : (
                <Link to="/checkout" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block">
                  Proceed to checkout <ArrowRight />
                </Link>
              )}
              <Link to="/products" className="rg-btn rg-btn--outline rg-btn--block">
                Continue shopping
              </Link>
            </div>

            {/* Promo Code */}
            <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--rg-border)" }}>
              <PromoCode />
            </div>

            <p className="rg-secure" style={{ marginTop: 20 }}>
              <Info /> Prices include GST and all discounts
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
