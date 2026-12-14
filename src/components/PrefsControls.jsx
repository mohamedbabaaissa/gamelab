import { useEffect, useRef, useState } from 'react';
import { useI18n, LANGUAGES } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';
import './PrefsControls.css';

const Sun = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);
const Moon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

/** Sun/moon button: switches dark mode on and off (remembered in this browser). */
export function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme();
  const { t } = useI18n();
  const label = isDark ? t('common.lightMode') : t('common.darkMode');
  return (
    <button type="button" className={`prefs-btn ${className}`} onClick={toggle} aria-label={label} title={label}>
      {isDark ? <Sun /> : <Moon />}
    </button>
  );
}

/** EN / FR / AR picker (small dropdown). */
export function LanguageSwitcher({ className = '' }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const current = LANGUAGES.find((l) => l.code === lang);
  return (
    <div className={`lang ${className}`} ref={ref}>
      <button type="button" className="prefs-btn lang__btn" aria-haspopup="listbox" aria-expanded={open} aria-label={t('common.language')} onClick={() => setOpen((o) => !o)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></svg>
        <span className="lang__code">{current.short}</span>
      </button>
      {open && (
        <ul className="lang__menu" role="listbox" aria-label={t('common.language')}>
          {LANGUAGES.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === lang}>
              <button type="button" lang={l.code} className={`lang__item${l.code === lang ? ' lang__item--on' : ''}`} onClick={() => { setLang(l.code); setOpen(false); }}>
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
