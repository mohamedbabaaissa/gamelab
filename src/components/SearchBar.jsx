import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';
import './SearchBar.css';

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

/**
 * SearchBar
 *
 * Two modes:
 *  - inline:  always visible input (use inside a search page)
 *  - overlay: icon triggers an expanding overlay (use in Header)
 *
 * @param {'inline'|'overlay'} mode
 * @param {string}  placeholder
 * @param {function} onSearch   — called with the query string on submit
 */
function SearchBar({ mode = 'overlay', placeholder, onSearch }) {
  const { t } = useI18n();
  const ph = placeholder ?? t('search.placeholder');
  const [open, setOpen] = useState(mode === 'inline');
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Focus input when overlay opens
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  // Close overlay on Escape
  useEffect(() => {
    if (mode !== 'overlay') return;
    const handler = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [mode]);

  const handleClose = () => {
    setOpen(false);
    setQuery('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (onSearch) {
      onSearch(trimmed);
    } else {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    }

    if (mode === 'overlay') handleClose();
  };

  if (mode === 'overlay') {
    return (
      <>
        {/* Trigger icon button */}
        <button
          type="button"
          className="searchbar__trigger"
          onClick={() => setOpen(true)}
          aria-label={t('search.open')}
          aria-expanded={open}
        >
          <SearchIcon />
        </button>

        {/* Overlay */}
        {open && (
          <>
            <div className="searchbar__backdrop" onClick={handleClose} aria-hidden="true" />
            <div className="searchbar__overlay" role="search">
              <form className="searchbar__form" onSubmit={handleSubmit}>
                <span className="searchbar__icon"><SearchIcon /></span>
                <input
                  ref={inputRef}
                  type="search"
                  className="searchbar__input"
                  placeholder={ph}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label={t('search.aria')}
                  autoComplete="off"
                />
                {query && (
                  <button
                    type="button"
                    className="searchbar__clear"
                    onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                    aria-label={t('search.clear')}
                  >
                    <CloseIcon />
                  </button>
                )}
                <button type="submit" className="searchbar__submit">{t('search.submit')}</button>
              </form>
              <button type="button" className="searchbar__close" onClick={handleClose} aria-label={t('search.close')}>
                <CloseIcon />
              </button>
            </div>
          </>
        )}
      </>
    );
  }

  // Inline mode
  return (
    <form className="searchbar__inline" onSubmit={handleSubmit} role="search">
      <span className="searchbar__icon"><SearchIcon /></span>
      <input
        ref={inputRef}
        type="search"
        className="searchbar__input"
        placeholder={ph}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={t('search.aria')}
        autoComplete="off"
      />
      {query && (
        <button
          type="button"
          className="searchbar__clear"
          onClick={() => setQuery('')}
          aria-label={t('search.clear')}
        >
          <CloseIcon />
        </button>
      )}
    </form>
  );
}

export default SearchBar;
