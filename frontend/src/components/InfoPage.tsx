import { ReactNode } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { formatPrice } from '../lib/format';
import { Empty, Page } from './store/Feedback';
import { STORE } from './store/storeInfo';

// Sample text for the demo store. Have the policies written properly, with
// legal advice where needed, before using this for a real business.

interface Section {
  id?: string;
  heading: string;
  body: ReactNode;
}

const contact = (
  <>
    call <a href={STORE.phoneHref}>{STORE.phone}</a> or write to <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
  </>
);

const PAGES: Record<string, { title: string; intro: string; sections: Section[] }> = {
  faq: {
    title: 'Frequently asked questions',
    intro: 'Quick answers about ordering, payment and your account.',
    sections: [
      { heading: 'How do I place an order?', body: <>Create an account, add products to your cart and check out. You'll get a receipt straight away, and can find it again under <Link to="/orders">My orders</Link>.</> },
      { heading: 'How can I pay?', body: 'Cash on delivery, UPI or card. This is a demo store, so UPI and card payments are simulated: no money moves and no payment details are collected.' },
      { heading: 'How do promo codes work?', body: <>Enter the code in your cart. {STORE.promoCode} takes 10% off your first order of {formatPrice(STORE.freeDeliveryOver)} or more, and SAVE50 takes ₹50 off any order of ₹999 or more. You can use one code per order.</> },
      { heading: 'Can I cancel an order?', body: <>Yes, until we start packing it. Open the order under <Link to="/orders">My orders</Link> and choose Cancel order. After that, {contact}.</> },
      { heading: 'Who can write reviews?', body: 'Anyone who has received the product. You can change your review later.' },
      { id: 'password', heading: 'I forgot my password', body: <>We can't send reset emails yet. Please {contact}.</> },
    ],
  },
  delivery: {
    title: 'Shipping and delivery',
    intro: 'Where we deliver, when, and what it costs.',
    sections: [
      { heading: 'Delivery charges', body: <>Delivery is free on orders of {formatPrice(STORE.freeDeliveryOver)} or more. Below that it costs ₹40. The amount is worked out before any promo code.</> },
      { heading: 'Delivery area and times', body: 'We deliver across Jaipur. Orders placed before 6:00 pm usually arrive the same day; later ones arrive the next morning.' },
      { heading: 'Frozen foods', body: 'Frozen items travel in insulated bags. Please put them in the freezer as soon as they arrive.' },
      { heading: 'Following your order', body: <>Your order moves from placed to packed, out for delivery and delivered. See where it is under <Link to="/orders">My orders</Link>.</> },
    ],
  },
  returns: {
    title: 'Returns and refunds',
    intro: "If something isn't right, we'll fix it.",
    sections: [
      { heading: 'Seven-day returns', body: 'Return unopened products within 7 days of delivery for a full refund.' },
      { heading: 'Damaged, wrong or expired items', body: <>Tell us within 48 hours and we'll replace or refund them: {contact}. A photo helps.</> },
      { heading: 'What we cannot take back', body: 'Opened food, frozen foods and opened personal care products, unless they arrived faulty.' },
      { heading: 'How refunds are paid', body: 'To the method you paid with, within 5 to 7 working days. Cash orders are refunded in cash or by UPI.' },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'What we store about you, and why.',
    sections: [
      { heading: 'What we collect', body: 'Your name, email address and phone number, the addresses you give at checkout, your orders and your reviews. Your password is stored only in hashed form. Your name appears next to reviews you write.' },
      { heading: 'What we use it for', body: 'To deliver your orders, show your order history and help when you contact us. We do not sell your information.' },
      { id: 'storage', heading: 'Cookies and browser storage', body: "We don't use advertising cookies. Your browser stores your login, wishlist and recently viewed products so the store works as you expect. Clearing your browser data removes them." },
      { heading: 'Other services', body: 'Some photos load from Unsplash and the typeface loads from Google Fonts, so those services see your IP address.' },
      { heading: 'Your choices', body: <>To see, correct or delete your information, {contact}.</> },
    ],
  },
  terms: {
    title: 'Terms of service',
    intro: 'The basics of buying from us.',
    sections: [
      { heading: 'A demo store', body: `${STORE.name} is a demonstration. Products, brands, customers and reviews are made up, and orders are not delivered.` },
      { heading: 'Prices', body: 'All prices are in Indian rupees and include GST. You pay the price shown at checkout, even if it changes later.' },
      { heading: 'Availability', body: 'An order is accepted only if everything in it is in stock at that moment. Otherwise checkout tells you what to change.' },
      { heading: 'Your account', body: 'Keep your password to yourself, and give correct contact details so we can deliver.' },
      { heading: 'Reviews', body: 'Write about your own experience and keep it civil. We may remove reviews that are abusive or misleading.' },
    ],
  },
};

const NAV = [
  ['faq', 'FAQs'],
  ['delivery', 'Delivery'],
  ['returns', 'Returns'],
  ['privacy', 'Privacy'],
  ['terms', 'Terms'],
];

/** Help and policy pages, at /info/faq, /info/delivery and so on. */
export function InfoPage() {
  const { slug = '' } = useParams();
  const page = Object.keys(PAGES).includes(slug) ? PAGES[slug] : null;

  if (!page)
    return (
      <Page>
        <Empty icon={Compass} title="Page not found" text="The link may be old or mistyped.">
          <Link to="/info/faq" className="rg-btn rg-btn--primary">See our FAQs</Link>
        </Empty>
      </Page>
    );
  return (
    <Page narrow>
      <nav className="rg-chip-row" aria-label="Help pages" style={{ marginBottom: 28 }}>
        {NAV.map(([key, label]) => (
          <NavLink key={key} to={`/info/${key}`} className={({ isActive }) => `rg-chip ${isActive ? 'is-active' : ''}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <h1 className="rg-h1">{page.title}</h1>
      <p className="rg-lead" style={{ margin: '8px 0 28px' }}>{page.intro}</p>
      <div className="rg-card rg-card-pad rg-prose">
        {page.sections.map(({ id, heading, body }) => (
          <section key={heading} id={id}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </Page>
  );
}
