import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../../utils/currency';
import { useI18n } from '../../i18n/I18nContext';
import './Support.css';

/* Help-center landing page (design: "How can we help?") */
const TOPICS = [
  { n: 1, to: '/shipping', tint: 'a' },
  { n: 2, to: '/returns',  tint: 'b' },
  { n: 3, to: '/faq',      tint: 'c' },
  { n: 4, to: '/contact',  tint: 'd' },
];
const FAQ_COUNT = 5;

function Support() {
  const [open, setOpen] = useState(0);
  const [query, setQuery] = useState('');
  const { t } = useI18n();
  const allFaqs = Array.from({ length: FAQ_COUNT }, (_, i) => ({
    id: i + 1,
    q: t(`support.faq${i + 1}.q`),
    a: t(`support.faq${i + 1}.a`, { free: formatPrice(FREE_SHIPPING_THRESHOLD) }),
  }));

  const q = query.trim().toLowerCase();
  const faqs = q
    ? allFaqs.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    : allFaqs;

  return (
    <main className="support">
      <section className="support__hero">
        <div className="container">
          <h1 className="support__title">{t('support.title')}</h1>
          <div className="support__search">
            <label htmlFor="support-search" className="support__search-label">{t('support.searchLabel')}</label>
            <input
              id="support-search"
              type="search"
              className="support__search-input"
              placeholder={t('support.searchPlaceholder')}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setOpen(0); }}
            />
          </div>
        </div>
      </section>

      <section className="support__section">
        <div className="container">
          <div className="support__topics">
            {TOPICS.map((topic) => (
              <Link key={topic.n} to={topic.to} className="support__topic">
                <span className={`support__topic-icon support__topic-icon--${topic.tint}`} aria-hidden="true" />
                <span className="support__topic-title">{t(`support.topic${topic.n}.title`)}</span>
                <span className="support__topic-desc">{t(`support.topic${topic.n}.desc`)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="support__section">
        <div className="container support__faq">
          <div className="support__faq-intro">
            <h2 className="support__h2">{t('support.faqTitle')}</h2>
            <p className="support__lead">{t('support.faqLead')}</p>
          </div>
          <div className="support__faq-list">
            {faqs.length === 0 && (
              <p className="support__empty">{t('support.empty', { query })}</p>
            )}
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.id} className="support__faq-item">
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
              <span className="support__contact-eyebrow">{t('support.contactEyebrow')}</span>
              <h2 className="support__contact-title">{t('support.contactTitle')}</h2>
              <p className="support__contact-text">
                {t('support.contactText')}
              </p>
            </div>
            <Button to="/contact" size="lg" className="support__contact-btn">{t('support.contactBtn')}</Button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Support;
