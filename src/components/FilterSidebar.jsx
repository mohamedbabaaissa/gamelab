import { useState, useEffect } from 'react';
import Rating from './Rating';
import { PRICE_RANGES, RATING_OPTIONS, priceRangeLabel, ratingOptionLabel } from '../hooks/useProductFilter';
import { useI18n } from '../i18n/I18nContext';
import './FilterSidebar.css';

/* ── Icons ──────────────────────────────────── */
const ChevronIcon = ({ open }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    className={`fsb__chevron${open ? ' fsb__chevron--open' : ''}`} aria-hidden="true">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12"/>
  </svg>
);

/* ── Collapsible group ──────────────────────── */
function FilterGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="fsb__group">
      <button
        type="button"
        className="fsb__group-header"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        <span className="fsb__group-title">{title}</span>
        <ChevronIcon open={open} />
      </button>
      {open && <div className="fsb__group-body">{children}</div>}
    </div>
  );
}

/* ── Checkbox row ───────────────────────────── */
function CheckRow({ label, checked, onChange, count }) {
  return (
    <label className="fsb__check-row">
      <input type="checkbox" className="fsb__check" checked={checked} onChange={onChange} />
      <span className="fsb__check-label">{label}</span>
      {count != null && <span className="fsb__check-count">{count}</span>}
    </label>
  );
}

/* ── Radio row ──────────────────────────────── */
function RadioRow({ value, current, onChange, children }) {
  return (
    <label className={`fsb__radio-row${current === value ? ' fsb__radio-row--active' : ''}`}>
      <input
        type="radio"
        className="fsb__radio"
        value={value}
        checked={current === value}
        onChange={() => onChange(value)}
      />
      {children}
    </label>
  );
}

/* ─────────────────────────────────────────────
   FilterSidebar
   Props mirror useProductFilter return values.
───────────────────────────────────────────── */
function FilterSidebar({
  selectedCats, toggleCat,
  selectedBrands, toggleBrand,
  priceRange, setPriceRange,
  minRating, setMinRating,
  inStockOnly, setInStockOnly,
  onSaleOnly, setOnSaleOnly,
  activeFilterCount, clearAll,
  availableBrands,
  availableCategories,
  sourceProducts = [],
  mobileOpen,
  onMobileClose,
  showCategoryFilter = true,
}) {
  const { t, tCat } = useI18n();

  /* Lock body scroll when mobile drawer is open */
  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = 'hidden';
    else            document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  /* Close the mobile drawer with Escape */
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onMobileClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen, onMobileClose]);

  /* Per-brand and per-category counts from source list */
  const brandCounts = {};
  const catCounts   = {};
  sourceProducts.forEach(p => {
    brandCounts[p.brand]    = (brandCounts[p.brand]    ?? 0) + 1;
    catCounts[p.category]   = (catCounts[p.category]   ?? 0) + 1;
  });

  const body = (
    <div className="fsb__inner">
      {/* Header */}
      <div className="fsb__header">
        <span className="fsb__title">
          {t('filter.title')}
          {activeFilterCount > 0 && (
            <span className="fsb__active-badge">{activeFilterCount}</span>
          )}
        </span>
        <div className="fsb__header-right">
          {activeFilterCount > 0 && (
            <button type="button" className="fsb__clear-btn" onClick={clearAll}>
              {t('filter.clearAll')}
            </button>
          )}
          <button
            type="button"
            className="fsb__close-btn"
            onClick={onMobileClose}
            aria-label={t('filter.close')}
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      <div className="fsb__scroll">

        {/* Category */}
        {showCategoryFilter && availableCategories.length > 0 && (
          <FilterGroup title={t('filter.category')}>
            {availableCategories.map(({ slug, label }) => (
              <CheckRow
                key={slug}
                label={tCat(slug, label)}
                checked={selectedCats.includes(slug)}
                onChange={() => toggleCat(slug)}
                count={catCounts[slug]}
              />
            ))}
          </FilterGroup>
        )}

        {/* Brand */}
        <FilterGroup title={t('filter.brand')}>
          {availableBrands.map(brand => (
            <CheckRow
              key={brand}
              label={brand}
              checked={selectedBrands.includes(brand)}
              onChange={() => toggleBrand(brand)}
              count={brandCounts[brand]}
            />
          ))}
        </FilterGroup>

        {/* Price */}
        <FilterGroup title={t('filter.price')}>
          {PRICE_RANGES.map((range) => (
            <RadioRow key={range.value} value={range.value} current={priceRange} onChange={setPriceRange}>
              <span className="fsb__radio-label">{priceRangeLabel(range, t)}</span>
            </RadioRow>
          ))}
        </FilterGroup>

        {/* Rating */}
        <FilterGroup title={t('filter.rating')}>
          {RATING_OPTIONS.map(({ value }) => (
            <RadioRow key={value} value={value} current={minRating} onChange={setMinRating}>
              {value === 0
                ? <span className="fsb__radio-label">{ratingOptionLabel(value, t)}</span>
                : <span className="fsb__radio-rating">
                    <Rating value={value} size="sm" />
                    <span className="fsb__radio-label">{t('filter.andUp')}</span>
                  </span>
              }
            </RadioRow>
          ))}
        </FilterGroup>

        {/* Availability */}
        <FilterGroup title={t('filter.availability')}>
          <CheckRow
            label={t('filter.inStockOnly')}
            checked={inStockOnly}
            onChange={e => setInStockOnly(e.target.checked)}
          />
          <CheckRow
            label={t('filter.onSale')}
            checked={onSaleOnly}
            onChange={e => setOnSaleOnly(e.target.checked)}
          />
        </FilterGroup>

      </div>

      {/* Mobile apply */}
      <div className="fsb__mobile-footer">
        <button type="button" className="fsb__apply-btn" onClick={onMobileClose}>
          {t('filter.showResults')}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="fsb fsb--desktop" aria-label={t('filter.aria')}>
        {body}
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div className="fsb__backdrop" onClick={onMobileClose} aria-hidden="true" />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fsb fsb--mobile${mobileOpen ? ' fsb--mobile-open' : ''}`}
        aria-label={t('filter.aria')}
        aria-modal={mobileOpen ? 'true' : undefined}
        inert={!mobileOpen}
      >
        {body}
      </aside>
    </>
  );
}

export default FilterSidebar;
