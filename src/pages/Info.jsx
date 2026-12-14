import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { formatPrice, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, EXPRESS_SHIPPING } from '../utils/currency';
import { useI18n } from '../i18n/I18nContext';
import './Info.css';

/* Store information for the footer's support and legal pages (text lives in i18n/locales/auth.js). */
const TOPICS = { shipping: 3, returns: 3, faq: 4, privacy: 3, terms: 3 };

function Info({ topic }) {
  const { t } = useI18n();
  const count = TOPICS[topic];
  if (!count) return null;
  const prices = { free: formatPrice(FREE_SHIPPING_THRESHOLD), standard: formatPrice(STANDARD_SHIPPING), express: formatPrice(EXPRESS_SHIPPING) };
  const title = t(`info.${topic}.title`);
  const sections = Array.from({ length: count }, (_, i) => ({
    h: t(`info.${topic}.s${i + 1}.h`),
    p: t(`info.${topic}.s${i + 1}.p`, prices),
  }));

  return (
    <main className="info">
      <header className="info__hero">
        <div className="info__wrap">
          <nav className="info__crumbs" aria-label={t('info.breadcrumb')}>
            <Link to="/">{t('info.home')}</Link> <span aria-hidden="true">/</span> <span>{title}</span>
          </nav>
          <h1 className="info__title">{title}</h1>
          <p className="info__intro">{t(`info.${topic}.intro`)}</p>
        </div>
      </header>

      <div className="info__wrap info__body">
        {sections.map((s) => (
          <section className="info__section" key={s.h}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
        <div className="info__cta">
          <p>{t('info.needHelp')}</p>
          <Button to="/contact" variant="primary">{t('info.contactUs')}</Button>
        </div>
      </div>
    </main>
  );
}

export default Info;
