import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SearchBar from './SearchBar';
import { useAuth } from '../auth/AuthContext';
import * as settingsService from '../services/settingsService';
import useAsync from '../hooks/useAsync';
import { useI18n } from '../i18n/I18nContext';
import { ThemeToggle, LanguageSwitcher } from './PrefsControls';
import './Header.css';

/* ── Nav link definitions ──────────────────── */
const NAV_LINKS = [
  { key: 'home',    to: '/', exact: true },
  { key: 'shop',    to: '/shop', exact: true },
  { key: 'deals',   to: '/shop?sale=1' },
  { key: 'contact', to: '/contact' },
];

/* ── Inline SVG icons ──────────────────────── */
const IconCart = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
);

const IconUser = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

/* ── Component ─────────────────────────────── */
function Header({ cartCount = 0 }) {
  const [menuOpen, setMenuOpen]   = useState(false);
  const [scrolled, setScrolled]   = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useI18n();
  const { data: storefront } = useAsync(() => settingsService.getPublicStorefront(), []);
  const storeName = storefront?.name || 'GameLab';
  const accountTo = user ? '/account' : '/login';
  const accountLabel = user ? t('header.myAccount') : t('header.account');
  const mobileMenuRef = useRef(null);

  // Add shadow when page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Trap focus / close on Escape in mobile menu
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    // Prevent body scroll while menu is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // Active state aware of query-string links (e.g. /shop?sale=1)
  const isLinkActive = (to, exact) => {
    const [path, qs = ''] = to.split('?');
    const want = new URLSearchParams(qs);
    const have = new URLSearchParams(location.search);
    if (to === '/shop' && have.get('sale')) return false; // "Deals" owns /shop?sale=1
    if (location.pathname !== path) {
      if (exact || !location.pathname.startsWith(`${path}/`)) return false;
    }
    if (qs) return [...want].every(([k, v]) => have.get(k) === v);
    return true;
  };

  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`} role="banner">
      <div className="container header__inner">

        {/* ── Logo ─────────────────────────── */}
        <Link to="/" className="header__logo" aria-label={t('header.goHome', { name: storeName })}>
          {storefront?.logo ? <img className="header__logo-image" src={storefront.logo} alt="" /> : <span className="header__logo-mark" aria-hidden="true"><span className="header__logo-dot" /></span>}
          <span className="header__logo-text">{storeName}</span>
        </Link>

        {/* ── Desktop nav ──────────────────── */}
        <nav className="header__nav" aria-label={t('header.mainNav')}>
          {NAV_LINKS.map(({ key, to, exact }) => {
            const active = isLinkActive(to, exact);
            return (
              <Link
                key={to}
                to={to}
                className={`header__nav-link${active ? ' header__nav-link--active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span className="header__nav-link-text">{t(`header.nav.${key}`)}</span>
                <span className="header__nav-link-bar" aria-hidden="true" />
              </Link>
            );
          })}
        </nav>

        {/* ── Desktop action icons ──────────── */}
        <div className="header__actions">
          {/* Search */}
          <SearchBar mode="overlay" />

          <LanguageSwitcher />
          <ThemeToggle />

          {/* Cart */}
          <Link
            to="/cart"
            className="header__icon-btn header__icon-btn--cart"
            aria-label={cartCount > 0 ? t('header.cartItems', { count: cartCount }) : t('header.cartEmpty')}
          >
            <IconCart />
            <span className={`header__badge${cartCount === 0 ? ' header__badge--zero' : ''}`} aria-hidden="true">
              {cartCount}
            </span>
          </Link>

          {/* Account */}
          <Link to={accountTo} className="header__icon-btn header__icon-btn--account" aria-label={accountLabel}>
            <IconUser />
          </Link>

          {/* Hamburger — mobile only */}
          <button
            className={`header__hamburger${menuOpen ? ' header__hamburger--open' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t('header.closeMenu') : t('header.openMenu')}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ── Mobile overlay + slide-in menu ─── */}
      {menuOpen && (
        <div
          className="header__mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <nav
        id="mobile-menu"
        ref={mobileMenuRef}
        className={`header__mobile-menu${menuOpen ? ' header__mobile-menu--open' : ''}`}
        aria-label={t('header.mobileNav')}
        aria-hidden={!menuOpen}
      >
        <div className="header__mobile-header">
          <Link to="/" className="header__logo" onClick={() => setMenuOpen(false)}>
            {storefront?.logo ? <img className="header__logo-image" src={storefront.logo} alt="" /> : <span className="header__logo-mark" aria-hidden="true"><span className="header__logo-dot" /></span>}
            <span className="header__logo-text">{storeName}</span>
          </Link>
          <button
            className="header__mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label={t('header.closeMenu')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <ul className="header__mobile-links">
          {NAV_LINKS.map(({ key, to, exact }) => (
            <li key={to}>
              <Link
                to={to}
                className={`header__mobile-link${isLinkActive(to, exact) ? ' header__mobile-link--active' : ''}`}
                aria-current={isLinkActive(to, exact) ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {t(`header.nav.${key}`)}
              </Link>
            </li>
          ))}
        </ul>

        <div className="header__mobile-divider" />

        <div className="header__mobile-actions">
          <Link to="/cart" className="header__mobile-action-link" onClick={() => setMenuOpen(false)}>
            <IconCart /> {t('header.cart')} <span className="header__mobile-count">{cartCount}</span>
          </Link>
          <Link to={accountTo} className="header__mobile-action-link" onClick={() => setMenuOpen(false)}>
            <IconUser /> {accountLabel}
          </Link>
          <div className="header__mobile-prefs"><LanguageSwitcher /><ThemeToggle /></div>
        </div>
      </nav>
    </header>
  );
}

export default Header;
