import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Loader2, Lock, ShoppingBasket, Smartphone } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api, errorMessage } from '../lib/api';
import { CheckoutErrors, CheckoutForm, checkForm } from '../lib/checkoutForm';
import { formatPrice } from '../lib/format';
import { OrderSummary } from '../types';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Empty, LoadError, Page, PageSkeleton } from './store/Feedback';
import { OrderTotals } from './store/OrderSummary';

const PAYMENT_OPTIONS = [
  { value: 'cod', label: 'Cash on delivery', icon: Banknote },
  { value: 'upi', label: 'UPI (demo)', icon: Smartphone },
  { value: 'card', label: 'Card (demo)', icon: CreditCard },
] as const;

type TextField = Exclude<keyof CheckoutForm, 'payment_method'>;

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, totals, promo, loading, error, refresh, removePromo } = useCart();
  const [placing, setPlacing] = useState(false);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [form, setForm] = useState<CheckoutForm>({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    address: '',
    city: '',
    pincode: '',
    payment_method: 'cod',
  });

  // Start from the last delivery address, without replacing anything typed.
  useEffect(() => {
    api<{ orders: OrderSummary[] }>('/orders/mine')
      .then(({ orders }) => {
        const last = orders.find((o) => o.pincode);
        if (last)
          setForm((f) =>
            f.address || f.city || f.pincode
              ? f
              : { ...f, address: last.address ?? '', city: last.city ?? '', pincode: last.pincode ?? '' }
          );
      })
      .catch(() => {}); // only a convenience
  }, []);

  if (loading) return <Page><PageSkeleton /></Page>;
  if (error && cart.length === 0) return <Page><LoadError message={error} onRetry={refresh} /></Page>;
  if (cart.length === 0 && !placing)
    return (
      <Page>
        <Empty icon={ShoppingBasket} title="Your cart is empty" text="Add a few products before checking out.">
          <Link to="/products" className="rg-btn rg-btn--primary rg-btn--lg">Browse products</Link>
        </Empty>
      </Page>
    );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problems = checkForm(form);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    setPlacing(true);
    try {
      const { orderId } = await api<{ orderId: number }>('/orders/create', {
        method: 'POST',
        body: { ...form, promo_code: promo?.code, expected_total: totals.total },
      });
      navigate(`/order-receipt/${orderId}`, { replace: true, state: { justPlaced: true } });
      removePromo(); // used up; this also reloads the cart, which is now empty
    } catch (err) {
      toast.error(errorMessage(err));
      setPlacing(false);
      refresh(); // stock or prices may have changed
    }
  };

  // A function rather than a component, so inputs keep focus while typing.
  const field = (name: TextField, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="rg-field">
      <label htmlFor={name} className="rg-label">{label}<span className="rg-req">*</span></label>
      <input
        id={name}
        className="rg-input"
        value={form[name]}
        onChange={(e) => {
          setForm({ ...form, [name]: e.target.value });
          setErrors({ ...errors, [name]: undefined });
        }}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        required
        {...props}
      />
      {errors[name] && <span id={`${name}-error`} className="rg-hint rg-hint--error">{errors[name]}</span>}
    </div>
  );

  return (
    <Page>
      <ol className="rg-checkout-steps" aria-label="Checkout progress">
        <li className="is-done"><Link to="/cart" style={{ color: 'inherit' }}>Cart</Link></li>
        <li className="is-current" aria-current="step">Details &amp; payment</li>
        <li>Confirmation</li>
      </ol>
      <h1 className="rg-h1" style={{ marginBottom: 28 }}>Checkout</h1>

      <form onSubmit={handleSubmit} className="rg-two-col" noValidate>
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="rg-card rg-card-pad" aria-labelledby="rg-contact">
            <h2 id="rg-contact" className="rg-card-title"><span className="rg-step">1</span> Contact details</h2>
            <div className="rg-form-grid rg-form-grid--2">
              {field('name', 'Full name', { placeholder: 'Aarav Sharma', autoComplete: 'name' })}
              {field('phone', 'Mobile number', { type: 'tel', placeholder: '98765 43210', autoComplete: 'tel' })}
            </div>
          </section>

          <section className="rg-card rg-card-pad" aria-labelledby="rg-shipping">
            <h2 id="rg-shipping" className="rg-card-title"><span className="rg-step">2</span> Delivery address</h2>
            <div className="rg-form-grid">
              {field('address', 'House number and street', { placeholder: 'Flat 4B, Green Park Apartments, MG Road', autoComplete: 'street-address' })}
              <div className="rg-form-grid rg-form-grid--2">
                {field('city', 'City', { placeholder: 'Jaipur', autoComplete: 'address-level2' })}
                {field('pincode', 'PIN code', { inputMode: 'numeric', maxLength: 6, placeholder: '302001', autoComplete: 'postal-code' })}
              </div>
            </div>
          </section>

          <section className="rg-card rg-card-pad" aria-labelledby="rg-payment">
            <h2 id="rg-payment" className="rg-card-title"><span className="rg-step">3</span> Payment method</h2>
            <div className="rg-pay-options" role="radiogroup" aria-labelledby="rg-payment">
              {PAYMENT_OPTIONS.map(({ value, label, icon: Icon }) => (
                <label key={value} className="rg-pay">
                  <input
                    type="radio"
                    name="payment_method"
                    value={value}
                    checked={form.payment_method === value}
                    onChange={() => setForm({ ...form, payment_method: value })}
                  />
                  {label}
                  <Icon aria-hidden="true" />
                </label>
              ))}
            </div>
            <p className="rg-muted rg-small" style={{ margin: '14px 0 0' }}>
              {form.payment_method === 'cod'
                ? 'Pay in cash when your order arrives.'
                : "This is a demo payment. It always succeeds, no money moves, and we won't ask for any card or UPI details."}
            </p>
          </section>
        </div>

        <aside className="rg-card rg-card-pad rg-sticky" aria-labelledby="rg-order-summary">
          <h2 id="rg-order-summary" className="rg-card-title">Order summary</h2>

          <div className="rg-mini-items">
            {cart.map((item) => (
              <div key={item.id} className="rg-mini-item">
                <div className="rg-mini-thumb">
                  <ImageWithFallback src={item.image} alt="" />
                  <b aria-label={`Quantity ${item.quantity}`}>{item.quantity}</b>
                </div>
                <p>{item.name}</p>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--rg-border)' }}>
            <OrderTotals
              subtotal={totals.subtotal}
              discount={totals.discount}
              promoCode={promo?.code}
              deliveryFee={totals.delivery_fee}
              total={totals.total}
            />
          </div>

          <button type="submit" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block" style={{ marginTop: 24 }} disabled={placing}>
            {placing ? <Loader2 className="animate-spin" /> : <Lock />}
            {placing ? 'Placing your order…' : `Place order · ${formatPrice(totals.total)}`}
          </button>

          <p className="rg-muted" style={{ fontSize: '0.75rem', textAlign: 'center', margin: '12px 0 0' }}>
            By placing your order, you agree to our <Link to="/info/terms" style={{ color: 'inherit' }}>terms of service</Link>
          </p>
        </aside>
      </form>
    </Page>
  );
}
