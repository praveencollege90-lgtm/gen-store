import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Lock, ShoppingBasket, Smartphone, Wallet } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { formatPrice } from '../lib/format';
import { toast } from 'sonner@2.0.3';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, getCartTotal, clearCart } = useCart();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    paymentMethod: 'credit-card',
  });

  if (cart.length === 0) {
    return (
      <div className="rg-page">
        <div className="rg-container">
          <div className="rg-empty">
            <div className="rg-empty-icon"><ShoppingBasket /></div>
            <h2>Your cart is empty</h2>
            <p>Add a few products before checking out.</p>
            <div className="rg-empty-actions">
              <button type="button" className="rg-btn rg-btn--primary rg-btn--lg" onClick={() => navigate('/products')}>
                Browse products
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.zipCode) {
      toast.error('Please fill in all fields');
      return;
    }

    // Generate order ID and navigate to receipt
    const orderId = 'ORD-' + Date.now();
    const orderData = {
      id: orderId,
      items: cart,
      total,
      customerName: formData.name,
      address: `${formData.address}, ${formData.city}, ${formData.zipCode}`,
      phone: formData.phone,
      date: new Date().toISOString(),
    };

    // Store order data in sessionStorage
    sessionStorage.setItem('lastOrder', JSON.stringify(orderData));
    
    clearCart();
    toast.success('Order placed successfully!');
    navigate('/order-receipt');
  };

  const set = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [field]: e.target.value });

  const paymentOptions = [
    { value: 'upi', label: 'UPI', icon: Smartphone },
    { value: 'credit-card', label: 'Credit Card', icon: CreditCard },
    { value: 'debit-card', label: 'Debit Card', icon: Wallet },
    { value: 'paypal', label: 'PayPal', icon: Wallet },
    { value: 'cash-on-delivery', label: 'Cash on Delivery', icon: Banknote },
  ];

  return (
    <div className="rg-page">
      <div className="rg-container">
        <ol className="rg-checkout-steps" aria-label="Checkout progress">
          <li className="is-done"><Link to="/cart" style={{ color: 'inherit' }}>Cart</Link></li>
          <li className="is-current" aria-current="step">Details &amp; payment</li>
          <li>Confirmation</li>
        </ol>
        <h1 className="rg-h1" style={{ marginBottom: 28 }}>Checkout</h1>

        <form onSubmit={handleSubmit} className="rg-two-col" noValidate>
          <div style={{ display: 'grid', gap: 20 }}>
            {/* Contact Information */}
            <section className="rg-card rg-card-pad" aria-labelledby="rg-contact">
              <h2 id="rg-contact" className="rg-card-title"><span className="rg-step">1</span> Contact information</h2>
              <div className="rg-form-grid">
                <div className="rg-form-grid rg-form-grid--2">
                  <div className="rg-field">
                    <label htmlFor="name" className="rg-label">Full name<span className="rg-req">*</span></label>
                    <input id="name" className="rg-input" type="text" placeholder="Aarav Sharma" value={formData.name} onChange={set('name')} autoComplete="name" required />
                  </div>
                  <div className="rg-field">
                    <label htmlFor="email" className="rg-label">Email address<span className="rg-req">*</span></label>
                    <input id="email" className="rg-input" type="email" placeholder="you@example.com" value={formData.email} onChange={set('email')} autoComplete="email" required />
                  </div>
                </div>
                <div className="rg-field">
                  <label htmlFor="phone" className="rg-label">Phone number<span className="rg-req">*</span></label>
                  <input id="phone" className="rg-input" type="tel" placeholder="+91 98765 43210" value={formData.phone} onChange={set('phone')} autoComplete="tel" required />
                </div>
              </div>
            </section>

            {/* Shipping Address */}
            <section className="rg-card rg-card-pad" aria-labelledby="rg-shipping">
              <h2 id="rg-shipping" className="rg-card-title"><span className="rg-step">2</span> Delivery address</h2>
              <div className="rg-form-grid">
                <div className="rg-field">
                  <label htmlFor="address" className="rg-label">Street address<span className="rg-req">*</span></label>
                  <input id="address" className="rg-input" type="text" placeholder="Flat 4B, Green Park Apartments, MG Road" value={formData.address} onChange={set('address')} autoComplete="street-address" required />
                </div>
                <div className="rg-form-grid rg-form-grid--2">
                  <div className="rg-field">
                    <label htmlFor="city" className="rg-label">City<span className="rg-req">*</span></label>
                    <input id="city" className="rg-input" type="text" placeholder="Jaipur" value={formData.city} onChange={set('city')} autoComplete="address-level2" required />
                  </div>
                  <div className="rg-field">
                    <label htmlFor="zipCode" className="rg-label">PIN code<span className="rg-req">*</span></label>
                    <input id="zipCode" className="rg-input" type="text" inputMode="numeric" placeholder="302001" value={formData.zipCode} onChange={set('zipCode')} autoComplete="postal-code" required />
                  </div>
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rg-card rg-card-pad" aria-labelledby="rg-payment">
              <h2 id="rg-payment" className="rg-card-title"><span className="rg-step">3</span> Payment method</h2>
              <div className="rg-pay-options" role="radiogroup" aria-labelledby="rg-payment">
                {paymentOptions.map(({ value, label, icon: Icon }) => (
                  <label key={value} className="rg-pay">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={value}
                      checked={formData.paymentMethod === value}
                      onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    />
                    {label}
                    <Icon aria-hidden="true" />
                  </label>
                ))}
              </div>
              <p className="rg-muted rg-small" style={{ margin: '14px 0 0' }}>
                This is a demo. No real payment will be processed.
              </p>
            </section>
          </div>

          {/* Order Summary */}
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

            <dl className="rg-summary-rows" style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--rg-border)' }}>
              <div className="rg-summary-row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="rg-summary-row">
                <dt>Shipping</dt>
                <dd className={shipping === 0 ? 'rg-free' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</dd>
              </div>
              <div className="rg-summary-row">
                <dt>Tax</dt>
                <dd>{formatPrice(tax)}</dd>
              </div>
              <div className="rg-summary-total">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <button type="submit" className="rg-btn rg-btn--primary rg-btn--lg rg-btn--block" style={{ marginTop: 24 }}>
              <Lock /> Confirm order · {formatPrice(total)}
            </button>

            <p className="rg-muted" style={{ fontSize: '0.75rem', textAlign: 'center', margin: '12px 0 0' }}>
              By placing your order, you agree to our terms and conditions
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
}
