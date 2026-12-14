import { Link } from 'react-router-dom';
import * as settingsService from '../services/settingsService';
import useAsync from '../hooks/useAsync';
import { useI18n } from '../i18n/I18nContext';
import { LanguageSwitcher } from './PrefsControls';
import './Footer.css';

/* ── Data ──────────────────────────────────── */
const FOOTER_COLS = [
  {
    heading: 'footer.shop',
    links: [
      { cat: 'mice',        to: '/shop?category=mice' },
      { cat: 'keyboards',    to: '/shop?category=keyboards' },
      { cat: 'headsets',    to: '/shop?category=headsets' },
      { cat: 'controllers',  to: '/shop?category=controllers' },
      { cat: 'monitors',    to: '/shop?category=monitors' },
      { cat: 'gaming-pcs',   to: '/shop?category=gaming-pcs' },
      { cat: 'accessories',  to: '/shop?category=accessories' },
    ],
  },
  {
    heading: 'footer.support',
    links: [
      { label: 'footer.help',  to: '/support' },
      { label: 'footer.contact',   to: '/contact' },
      { label: 'footer.shipping',     to: '/shipping' },
      { label: 'footer.returns',      to: '/returns' },
      { label: 'footer.faq',          to: '/faq' },
    ],
  },
  {
    heading: 'footer.company',
    links: [
      { label: 'footer.privacy', to: '/privacy' },
      { label: 'footer.terms',   to: '/terms' },
    ],
  },
];

/* ── Social icons (inline SVG — no extra deps) */
const SOCIALS = [
  {
    key: 'x',
    label: 'Twitter / X',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <circle cx="12" cy="12" r="4"/>
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
      </svg>
    ),
  },
  {
    key: 'youtube',
    label: 'YouTube',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
  },
  {
    key: 'discord',
    label: 'Discord',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.317 4.492c-1.53-.69-3.17-1.2-4.885-1.49a.075.075 0 0 0-.079.036c-.21.369-.444.85-.608 1.23a18.566 18.566 0 0 0-5.487 0 12.36 12.36 0 0 0-.617-1.23A.077.077 0 0 0 8.562 3c-1.714.29-3.354.8-4.885 1.491a.07.07 0 0 0-.032.027C.533 9.093-.32 13.555.099 17.961a.08.08 0 0 0 .031.055 20.03 20.03 0 0 0 5.993 2.98.078.078 0 0 0 .084-.026 13.83 13.83 0 0 0 1.226-1.963.074.074 0 0 0-.041-.104 13.175 13.175 0 0 1-1.872-.878.075.075 0 0 1-.008-.125c.126-.093.252-.19.372-.287a.075.075 0 0 1 .078-.01c3.927 1.764 8.18 1.764 12.061 0a.075.075 0 0 1 .079.009c.12.098.245.195.372.288a.075.075 0 0 1-.006.125c-.598.344-1.22.635-1.873.877a.075.075 0 0 0-.041.105c.36.687.772 1.341 1.225 1.962a.077.077 0 0 0 .084.028 19.963 19.963 0 0 0 6.002-2.981.076.076 0 0 0 .032-.054c.5-5.094-.838-9.52-3.549-13.442a.06.06 0 0 0-.031-.028zM8.02 15.278c-1.182 0-2.157-1.069-2.157-2.38 0-1.312.956-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.956 2.38-2.157 2.38zm7.975 0c-1.183 0-2.157-1.069-2.157-2.38 0-1.312.955-2.38 2.157-2.38 1.21 0 2.176 1.077 2.157 2.38 0 1.312-.946 2.38-2.157 2.38z"/>
      </svg>
    ),
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.6 6.7a5.6 5.6 0 0 1-3.4-1.9A5.6 5.6 0 0 1 14.8 1h-3.6v14.3a2.6 2.6 0 1 1-1.9-2.5V9.1a6.2 6.2 0 1 0 5.5 6.2V8.6a9.2 9.2 0 0 0 4.8 1.5V6.7z"/>
      </svg>
    ),
  },
  {
    key: 'facebook',
    label: 'Facebook',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.2-2.4-.2-2.5 0-4.1 1.5-4.1 4.2v2.7H7.7v3.3h2.7V22h3.1z"/>
      </svg>
    ),
  },
];

/* ── Component ─────────────────────────────── */
function Footer() {
  // Only links the admin has entered (Admin → Settings → Social Links) come back, so empty = no icon.
  const { data: links } = useAsync(() => settingsService.getPublicSocial(), []);
  const { data: storefront } = useAsync(() => settingsService.getPublicStorefront(), []);
  const { t, tCat } = useI18n();
  const storeName = storefront?.name || 'GameLab';
  const visibleSocials = SOCIALS.filter((s) => links?.[s.key]);

  return (
    <footer className="footer" role="contentinfo">

      {/* ── Main grid ─────────────────────── */}
      <div className="container footer__main">

        {/* Brand column */}
        <div className="footer__brand">
          <Link to="/" className="footer__logo" aria-label={t('footer.home', { name: storeName })}>
            {storefront?.logo ? <img className="footer__logo-image" src={storefront.logo} alt="" /> : <span className="footer__logo-mark" aria-hidden="true"><span className="footer__logo-dot" /></span>}
            <span className="footer__logo-text">{storeName}</span>
          </Link>

          <p className="footer__about">
            {t('footer.about', { name: storeName })}
          </p>
          <p className="footer__tagline">
            {t('footer.tagline', { name: storeName })}
          </p>

          {/* Social links */}
          {visibleSocials.length > 0 && (
          <div className="footer__socials" role="list" aria-label={t('footer.social')}>
            {visibleSocials.map(({ key, label, icon }) => (
              <a
                key={key}
                href={links[key]}
                className="footer__social-link"
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                role="listitem"
              >
                {icon}
              </a>
            ))}
          </div>
          )}
        </div>

        {/* Link columns */}
        {FOOTER_COLS.map(({ heading, links }) => (
          <div key={heading} className="footer__col">
            <h3 className="footer__col-heading">{t(heading)}</h3>
            <ul className="footer__col-list">
              {links.map(({ label, cat, to }) => (
                <li key={to}>
                  <Link to={to} className="footer__col-link">
                    {cat ? tCat(cat) : t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ── Bottom bar ────────────────────── */}
      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p className="footer__copy">
            {t('footer.rights', { year: new Date().getFullYear(), name: storeName })}
          </p>
          <p className="footer__credit">
            {t('footer.credit')}
          </p>
          <LanguageSwitcher />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
