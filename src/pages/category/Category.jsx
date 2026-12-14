import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import * as productService from '../../services/productService';
import * as categoryService from '../../services/categoryService';
import useAsync from '../../hooks/useAsync';
import { PageLoading, ErrorState } from '../../components/DataState';
import { SORT_OPTIONS, PRICE_RANGES, priceRangeLabel } from '../../hooks/useProductFilter';
import useProductFilter from '../../hooks/useProductFilter';
import FilterSidebar from '../../components/FilterSidebar';
import ProductGrid from '../../components/ProductGrid';
import Rating from '../../components/Rating';
import { useI18n } from '../../i18n/I18nContext';
import './Category.css';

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

const HomeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

/* ─────────────────────────────────────────────
   Category Page
   Single component handles ALL /category/:slug routes.
───────────────────────────────────────────── */
function CategoryContent({ slug, category, products }) {
  const { t, tCat } = useI18n();
  const catName = tCat(category.slug, category.name);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  /* Scroll to top on category change */
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [slug]);

  /* Source products for this category */
  const categoryProducts = productService.selectByCategory(products, slug);

  /* Filter hook — scoped to this category's products only */
  const filter = useProductFilter(categoryProducts);

  const {
    search, setSearch,
    sort, setSort,
    filtered,
    activeFilterCount,
    ...sidebarProps
  } = filter;

  /* Derived category stats */
  const avgRating = categoryProducts.length
    ? (categoryProducts.reduce((s, p) => s + p.rating, 0) / categoryProducts.length).toFixed(1)
    : null;
  const topBrands = [...new Set(categoryProducts.map(p => p.brand))].slice(0, 4);

  return (
    <main className="cat-page">

      {/* ── Banner ──────────────────────────── */}
      <section className="cat-page__banner" aria-label={t('catpage.bannerAria', { name: catName })}>
        {category.image && (
          <img
            src={category.image.replace('w=600', 'w=1400')}
            alt={catName}
            className="cat-page__banner-img"
            loading="eager"
          />
        )}
        <div className="cat-page__banner-overlay" aria-hidden="true" />

        <div className="container cat-page__banner-content">
          {/* Breadcrumb */}
          <nav className="cat-page__breadcrumb" aria-label={t('catpage.breadcrumb')}>
            <Link to="/" className="cat-page__bc-link">
              <HomeIcon /> {t('catpage.home')}
            </Link>
            <span className="cat-page__bc-sep" aria-hidden="true">/</span>
            <Link to="/shop" className="cat-page__bc-link">{t('catpage.shop')}</Link>
            <span className="cat-page__bc-sep" aria-hidden="true">/</span>
            <span className="cat-page__bc-current" aria-current="page">{catName}</span>
          </nav>

          <h1 className="cat-page__banner-title">{catName}</h1>
          <p className="cat-page__banner-desc">{category.description}</p>

          {/* Meta chips */}
          <div className="cat-page__banner-meta">
            <span className="cat-page__meta-chip">
              {t('catpage.products', { count: categoryProducts.length })}
            </span>
            {avgRating && (
              <span className="cat-page__meta-chip">
                <Rating value={Number(avgRating)} size="sm" /> {t('catpage.avg', { rating: avgRating })}
              </span>
            )}
            {topBrands.length > 0 && (
              <span className="cat-page__meta-chip">
                {topBrands.join(' · ')}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Main layout ─────────────────────── */}
      <div className="container cat-page__layout">

        {/* Sidebar — no category filter (already on a category page) */}
        <FilterSidebar
          {...sidebarProps}
          sourceProducts={categoryProducts}
          mobileOpen={mobileFiltersOpen}
          onMobileClose={() => setMobileFiltersOpen(false)}
          showCategoryFilter={false}
        />

        {/* Content */}
        <div className="cat-page__content">

          {/* Toolbar */}
          <div className="cat-page__toolbar">
            {/* Mobile filter button */}
            <button
              type="button"
              className="cat-page__filter-btn"
              onClick={() => setMobileFiltersOpen(true)}
              aria-expanded={mobileFiltersOpen}
            >
              <FilterIcon />
              {t('catpage.filters')}
              {activeFilterCount > 0 && (
                <span className="cat-page__filter-badge">{activeFilterCount}</span>
              )}
            </button>

            {/* Search */}
            <div className="cat-page__search">
              <span className="cat-page__search-icon"><SearchIcon /></span>
              <input
                type="search"
                className="cat-page__search-input"
                placeholder={t('catpage.searchPlaceholder', { name: catName.toLowerCase() })}
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label={t('catpage.searchAria', { name: catName })}
              />
            </div>

            {/* Count */}
            <span className="cat-page__count">
              {t('catpage.products', { count: filtered.length })}
            </span>

            {/* Sort */}
            <div className="cat-page__sort">
              <label htmlFor="cat-sort" className="cat-page__sort-label">{t('catpage.sort')}</label>
              <select
                id="cat-sort"
                className="cat-page__sort-select"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                {SORT_OPTIONS.map(({ value, labelKey }) => (
                  <option key={value} value={value}>{t(labelKey)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filter pills */}
          {activeFilterCount > 0 && (
            <div className="cat-page__active-filters">
              {filter.selectedBrands.map(brand => (
                <button
                  key={brand}
                  type="button"
                  className="cat-page__pill"
                  onClick={() => filter.toggleBrand(brand)}
                >
                  {brand} <span aria-hidden="true">×</span>
                </button>
              ))}
              {filter.priceRange !== 'all' && (
                <button
                  type="button"
                  className="cat-page__pill"
                  onClick={() => filter.setPriceRange('all')}
                >
                  {priceRangeLabel(PRICE_RANGES.find(r => r.value === filter.priceRange) ?? PRICE_RANGES[0], t)} <span aria-hidden="true">×</span>
                </button>
              )}
              {filter.inStockOnly && (
                <button
                  type="button"
                  className="cat-page__pill"
                  onClick={() => filter.setInStockOnly(false)}
                >
                  {t('filter.inStock')} <span aria-hidden="true">×</span>
                </button>
              )}
              {filter.onSaleOnly && (
                <button
                  type="button"
                  className="cat-page__pill"
                  onClick={() => filter.setOnSaleOnly(false)}
                >
                  {t('filter.onSale')} <span aria-hidden="true">×</span>
                </button>
              )}
              <button
                type="button"
                className="cat-page__pill cat-page__pill--clear"
                onClick={filter.clearAll}
              >
                {t('filter.clearAll')}
              </button>
            </div>
          )}

          {/* Product grid */}
          <ProductGrid
            products={filtered}
            columns={3}
            emptyMessage={t('catpage.empty', { name: catName.toLowerCase() })}
          />

          {/* Empty category (no products at all) */}
          {categoryProducts.length === 0 && (
            <div className="cat-page__empty-cat">
              <p>{t('catpage.soon', { name: catName })}</p>
              <Link to="/shop" className="cat-page__back-link">{t('catpage.back')}</Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

/* Loads category + products through the services, then renders the page */
function Category() {
  const { t } = useI18n();
  const { slug } = useParams();
  const { data, loading, error, reload } = useAsync(async () => {
    const [products, categories] = await Promise.all([productService.list(), categoryService.list()]);
    return { products, category: categories.find((c) => c.slug === slug) ?? null };
  }, [slug]);

  if (loading) return <PageLoading label={t('catpage.loading')} />;
  if (error) return <main className="cat-page"><ErrorState error={error} onRetry={reload} /></main>;
  if (!data.category) return <Navigate to="/404" replace />;
  return <CategoryContent key={slug} slug={slug} category={data.category} products={data.products} />;
}

export default Category;
