import ProductCard from './ProductCard';
import { useI18n } from '../i18n/I18nContext';
import './ProductGrid.css';

/**
 * ProductGrid
 *
 * Props:
 *   products      — array from data/products.js (required)
 *   columns       — 2 | 3 | 4  (default: 4; auto-wraps at breakpoints)
 *   emptyMessage  — string shown when products array is empty
 *   onAddToCart(product)   — bubbled up from ProductCard
 *   onToggleWishlist(id)   — bubbled up from ProductCard
 *   wishlist      — Set or array of wishlisted product IDs
 *   loading       — show skeleton placeholders
 *   skeletonCount — how many skeletons to show (default: 8)
 */
function ProductGrid({
  products = [],
  columns = 4,
  emptyMessage,
  onAddToCart,
  onToggleWishlist,
  wishlist = [],
  loading = false,
  skeletonCount = 8,
}) {
  const { t } = useI18n();
  const wishSet = new Set(Array.isArray(wishlist) ? wishlist : [...wishlist]);

  if (loading) {
    return (
      <div className={`pgrid pgrid--cols-${columns}`} aria-busy="true" aria-label={t('pc.loadingProducts')}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className="pgrid__skeleton" aria-hidden="true">
            <div className="pgrid__skeleton-image" />
            <div className="pgrid__skeleton-body">
              <div className="pgrid__skeleton-line pgrid__skeleton-line--short" />
              <div className="pgrid__skeleton-line" />
              <div className="pgrid__skeleton-line pgrid__skeleton-line--med" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="pgrid__empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          className="pgrid__empty-icon" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <p className="pgrid__empty-msg">{emptyMessage ?? t('pc.noProducts')}</p>
      </div>
    );
  }

  return (
    <div className={`pgrid pgrid--cols-${columns}`} role="list">
      {products.map((product) => (
        <div key={product.id} role="listitem">
          <ProductCard
            product={product}
            onAddToCart={onAddToCart}
            onToggleWishlist={onToggleWishlist}
            isWishlisted={wishSet.has(product.id)}
          />
        </div>
      ))}
    </div>
  );
}

export default ProductGrid;
