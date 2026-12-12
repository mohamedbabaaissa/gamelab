import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as productService from '../../services/productService';
import useAsync from '../../hooks/useAsync';
import { PageLoading, ErrorState } from '../../components/DataState';
import { SORT_OPTIONS, PRICE_RANGES } from '../../hooks/useProductFilter';
import useProductFilter from '../../hooks/useProductFilter';
import FilterSidebar from '../../components/FilterSidebar';
import ProductGrid from '../../components/ProductGrid';
import './Shop.css';

/* ── Icons ──────────────────────────────────── */
const FilterIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <line x1="4" y1="6" x2="20" y2="6"/>
    <line x1="8" y1="12" x2="16" y2="12"/>
    <line x1="11" y1="18" x2="13" y2="18"/>
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);

function ShopContent({ products: PRODUCTS }) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filter = useProductFilter(PRODUCTS);
  const [params] = useSearchParams();
  const qs = params.toString();

  // Apply links like /shop?category=mice, ?brand=Razer, ?q=mouse, ?sale=1, ?sort=newest.
  // Re-runs whenever the query string changes (e.g. clicking "Shop" or "Deals" in the nav).
  useEffect(() => {
    const p = new URLSearchParams(qs);
    filter.clearAll();
    if (p.get('q')) filter.setSearch(p.get('q'));
    if (p.get('category')) filter.setSelectedCats([p.get('category')]);
    if (p.get('brand')) filter.setSelectedBrands([p.get('brand')]);
    if (p.get('sale')) filter.setOnSaleOnly(true);
    filter.setSort(p.get('sort') === 'newest' ? 'newest' : 'popular');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs]);

  const {
    search, setSearch,
    sort, setSort,
    filtered,
    activeFilterCount,
    ...sidebarProps
  } = filter;

  return (
    <main className="shop-page">

      {/* ── Page header ─────────────────────── */}
      <div className="shop-page__hero">
        <div className="container">
          <nav className="shop-page__crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> / <span>Shop</span>
          </nav>
          <h1 className="shop-page__title">Shop all gear</h1>
          <p className="shop-page__subtitle">
            Precision accessories for every setup. Pick a category or browse everything.
          </p>
          <div className="shop-page__chips" role="group" aria-label="Categories">
            <button
              type="button"
              className={`shop-page__chip${filter.selectedCats.length === 0 ? ' shop-page__chip--on' : ''}`}
              onClick={() => filter.setSelectedCats([])}
            >
              All
            </button>
            {filter.availableCategories.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`shop-page__chip${filter.selectedCats.length === 1 && filter.selectedCats[0] === c.slug ? ' shop-page__chip--on' : ''}`}
                onClick={() => filter.setSelectedCats([c.slug])}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main layout ─────────────────────── */}
      <div className="container shop-page__layout">

        {/* Sidebar */}
        <FilterSidebar
          {...sidebarProps}
          sourceProducts={PRODUCTS}
          mobileOpen={mobileFiltersOpen}
          onMobileClose={() => setMobileFiltersOpen(false)}
          showCategoryFilter
        />

        {/* Content column */}
        <div className="shop-page__content">

          {/* Toolbar */}
          <div className="shop-page__toolbar">

            {/* Mobile filter trigger */}
            <button
              type="button"
              className="shop-page__filter-btn"
              onClick={() => setMobileFiltersOpen(true)}
              aria-expanded={mobileFiltersOpen}
            >
              <FilterIcon />
              Filters
              {activeFilterCount > 0 && (
                <span className="shop-page__filter-badge">{activeFilterCount}</span>
              )}
            </button>

            {/* Search */}
            <div className="shop-page__search">
              <span className="shop-page__search-icon"><SearchIcon /></span>
              <input
                type="search"
                className="shop-page__search-input"
                placeholder="Search products…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search products"
              />
            </div>

            {/* Result count */}
            <span className="shop-page__count">
              {filtered.length} {filtered.length === 1 ? 'result' : 'results'}
            </span>

            {/* Sort */}
            <div className="shop-page__sort">
              <label htmlFor="shop-sort" className="shop-page__sort-label">Sort:</label>
              <select
                id="shop-sort"
                className="shop-page__sort-select"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                {SORT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filter pills */}
          {activeFilterCount > 0 && (
            <div className="shop-page__active-filters">
              {filter.selectedCats.map(slug => (
                <button
                  key={slug}
                  type="button"
                  className="shop-page__pill"
                  onClick={() => filter.toggleCat(slug)}
                >
                  {filter.availableCategories.find(c => c.slug === slug)?.label ?? slug}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              {filter.selectedBrands.map(brand => (
                <button
                  key={brand}
                  type="button"
                  className="shop-page__pill"
                  onClick={() => filter.toggleBrand(brand)}
                >
                  {brand}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              {filter.priceRange !== 'all' && (
                <button
                  type="button"
                  className="shop-page__pill"
                  onClick={() => filter.setPriceRange('all')}
                >
                  {PRICE_RANGES.find(r => r.value === filter.priceRange)?.label ?? filter.priceRange}
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {filter.minRating > 0 && (
                <button
                  type="button"
                  className="shop-page__pill"
                  onClick={() => filter.setMinRating(0)}
                >
                  {filter.minRating}★ &amp; up
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {filter.inStockOnly && (
                <button
                  type="button"
                  className="shop-page__pill"
                  onClick={() => filter.setInStockOnly(false)}
                >
                  In Stock
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {filter.onSaleOnly && (
                <button
                  type="button"
                  className="shop-page__pill"
                  onClick={() => filter.setOnSaleOnly(false)}
                >
                  On Sale
                  <span aria-hidden="true">×</span>
                </button>
              )}
              <button
                type="button"
                className="shop-page__pill shop-page__pill--clear"
                onClick={filter.clearAll}
              >
                Clear all
              </button>
            </div>
          )}

          {/* Grid */}
          <ProductGrid
            products={filtered}
            columns={3}
            emptyMessage="No products match your filters. Try adjusting or clearing them."
          />
        </div>
      </div>
    </main>
  );
}

/* Loads the catalogue through the service, then renders the page */
function Shop() {
  const { data, loading, error, reload } = useAsync(() => productService.list(), []);
  if (loading) return <PageLoading label="Loading products…" />;
  if (error) return <main className="shop-page"><ErrorState error={error} onRetry={reload} /></main>;
  return <ShopContent products={data} />;
}

export default Shop;
