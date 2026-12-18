import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Twitter } from 'lucide-react';
import { toast } from 'sonner';
import { useCatalogue } from '../../context/CatalogueContext';
import { Logo } from '../store/Logo';
import { STORE, categoryHref } from '../store/storeInfo';

export function Footer() {
  const { categories } = useCatalogue();
  const [email, setEmail] = useState('');

  // Frontend-only for now: the API has no newsletter endpoint.
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    toast.success('Thanks! This is a demo store, so no emails will be sent.');
    setEmail('');
  };

  return (
    <footer className="rg-footer">
      <section className="rg-newsletter" aria-labelledby="rg-newsletter-title">
        <div className="rg-container">
          <div>
            <h2 id="rg-newsletter-title">Get fresh deals every week</h2>
            <p>New arrivals, seasonal offers and member-only discounts. No spam, unsubscribe anytime.</p>
          </div>
          <form onSubmit={handleSubscribe}>
            <label htmlFor="rg-newsletter-email" className="rg-sr-only">
              Email address
            </label>
            <input
              id="rg-newsletter-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <button type="submit" className="rg-btn rg-btn--accent">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <div className="rg-container">
        <div className="rg-footer-main">
          <div className="rg-footer-brand">
            <Logo variant="light" />
            <p>
              Your neighbourhood general store, now online. Quality groceries, snacks and household
              essentials at honest prices, delivered to your doorstep.
            </p>
            <div className="rg-socials">
              <a href="https://fb.com/ngskamand" aria-label="Facebook">
                <Facebook />
              </a>
              <a href="https://x.com/ngskamand" aria-label="Twitter">
                <Twitter />
              </a>
              <a href="https://instagram.com/ngskamand" aria-label="Instagram">
                <Instagram />
              </a>
              <a href={STORE.whatsappHref} aria-label="WhatsApp">
                <MessageCircle />
              </a>
            </div>
          </div>

          <nav aria-labelledby="rg-footer-shop">
            <h3 id="rg-footer-shop">Shop</h3>
            <ul>
              <li><Link to="/products">All products</Link></li>
              {categories.slice(0, 6).map(({ name: c }) => (
                <li key={c}>
                  <Link to={categoryHref(c)}>{c}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="rg-footer-account">
            <h3 id="rg-footer-account">Account</h3>
            <ul>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/signup">Create account</Link></li>
              <li><Link to="/orders">My orders</Link></li>
              <li><Link to="/cart">My cart</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/admin">Admin</Link></li>
            </ul>
          </nav>

          <nav aria-labelledby="rg-footer-help">
            <h3 id="rg-footer-help">Help</h3>
            <ul>
              <li><Link to="/info/faq">FAQs</Link></li>
              <li><Link to="/info/delivery">Shipping &amp; delivery</Link></li>
              <li><Link to="/info/returns">Returns &amp; refunds</Link></li>
              <li><Link to="/info/privacy">Privacy policy</Link></li>
              <li><Link to="/info/terms">Terms of service</Link></li>
            </ul>
          </nav>

          <div className="rg-footer-contact-col">
            <h3>Contact us</h3>
            <ul className="rg-footer-contact">
              <li>
                <MapPin aria-hidden="true" />
                <span>{STORE.address}</span>
              </li>
              <li>
                <Phone aria-hidden="true" />
                <a href={STORE.phoneHref}>{STORE.phone}</a>
              </li>
              <li>
                <Mail aria-hidden="true" />
                <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
              </li>
              <li>
                <Clock aria-hidden="true" />
                <span>{STORE.hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="rg-footer-bottom">
        <div className="rg-container">
          <p style={{ margin: 0 }}>© {new Date().getFullYear()} {STORE.name}. All rights reserved.</p>
          <div className="rg-footer-legal">
            <Link to="/info/privacy">Privacy</Link>
            <Link to="/info/terms">Terms</Link>
            <Link to="/info/privacy#storage">Cookies</Link>
          </div>
          <div className="rg-pay-badges" aria-label="Payment methods we accept">
            <span>UPI</span>
            <span>VISA</span>
            <span>MASTERCARD</span>
            <span>RUPAY</span>
            <span>COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
