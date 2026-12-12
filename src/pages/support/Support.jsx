import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../../utils/currency';
import './Support.css';

/* Help-center landing page (design: "How can we help?") */
const TOPICS = [
  { title: 'Orders & shipping',    desc: 'Delivery times, costs and tracking.',              to: '/shipping', tint: 'a' },
  { title: 'Returns & refunds',    desc: 'Send an item back within 30 days.',                to: '/returns',  tint: 'b' },
  { title: 'Warranty & repairs',   desc: 'Faulty gear? We replace it or refund you.',        to: '/faq',      tint: 'c' },
  { title: 'Contact the team',     desc: 'Ask about a product, an order or your setup.',     to: '/contact',  tint: 'd' },
];

const FAQS = [
  { q: 'How does the warranty work?', a: 'Every GameLab product is covered against defects and includes the manufacturer warranty. If something fails, contact us with your order number and we will repair or replace it.' },
  { q: 'What is your return policy?', a: 'You can return unused products in their original packaging within 30 days of delivery for a full refund. Refunds go back to your original payment method within 5–7 business days.' },
  { q: 'How long does shipping take?', a: `Standard delivery takes 3–6 business days and express takes 1–2 business days to major cities. Orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)} ship free.` },
  { q: 'Are the products genuine?', a: 'Yes. Every product comes from the brand or an authorised distributor.' },
  { q: 'Can I change or cancel my order?', a: 'Contact us as soon as possible. While an order is still Processing we can usually change or cancel it.' },
];

function Support() {
  const [open, setOpen] = useState(0);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const faqs = q
    ? FAQS.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    : FAQS;

  return (
    <main className="support">
      <section className="support__hero">
        <div className="container">
          <h1 className="support__title">How can we help?</h1>
          <div className="support__search">
            <label htmlFor="support-search" className="support__search-label">Search help articles</label>
            <input
              id="support-search"
              type="search"
              className="support__search-input"
              placeholder="Returns, warranty, shipping…"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(0); }}
            />
          </div>
        </div>
      </section>

      <section className="support__section">
        <div className="container">
          <div className="support__topics">
            {TOPICS.map((t) => (
              <Link key={t.title} to={t.to} className="support__topic">
                <span className={`support__topic-icon support__topic-icon--${t.tint}`} aria-hidden="true" />
                <span className="support__topic-title">{t.title}</span>
                <span className="support__topic-desc">{t.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="support__section">
        <div className="container support__faq">
          <div className="support__faq-intro">
            <h2 className="support__h2">Common questions</h2>
            <p className="support__lead">Quick answers to what players ask us most.</p>
          </div>
          <div className="support__faq-list">
            {faqs.length === 0 && (
              <p className="support__empty">No articles match “{query}”. Try another word or contact us.</p>
            )}
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className="support__faq-item">
                  <button
                    type="button"
                    className="support__faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    {f.q}
                    <span className="support__faq-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <p className="support__faq-a">{f.a}</p>}
                </div>
              );
            })}
            <div className="support__faq-end" />
          </div>
        </div>
      </section>

      <section className="support__section">
        <div className="container">
          <div className="support__contact">
            <div>
              <span className="support__contact-eyebrow">Contact</span>
              <h2 className="support__contact-title">Talk to a real person.</h2>
              <p className="support__contact-text">
                Find our email and phone details here. GameLab Pass members get priority replies.
              </p>
            </div>
            <Button to="/contact" size="lg" className="support__contact-btn">View contact details</Button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Support;
