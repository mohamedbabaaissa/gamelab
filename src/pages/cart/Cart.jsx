import { Link, useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import { useCart } from '../../context/CartContext';
import * as productService from '../../services/productService';
import useAsync from '../../hooks/useAsync';
import ProductGrid from '../../components/ProductGrid';
import Button from '../../components/Button';
import './Cart.css';
import { formatPrice, STANDARD_SHIPPING, FREE_SHIPPING_THRESHOLD } from '../../utils/currency';
import ProductImage from '../../components/ProductImage';

const SHIPPING_THRESHOLD = FREE_SHIPPING_THRESHOLD;
const SHIPPING_COST      = STANDARD_SHIPPING;

function Cart() {
  const { items, removeItem, setQty, subtotal, totalItems } = useCart();
  const navigate = useNavigate();
  const { t } = useI18n();

  const shipping      = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total         = subtotal + shipping;
  // Recommendations are optional: while loading (or if the request fails) the cart still works.
  const { data: allProducts } = useAsync(() => productService.list(), []);
  const recommended   = productService.selectFeatured(allProducts ?? [])
    .filter(p => !items.find(i => i.id === p.id))
    .slice(0, 4);

  if (items.length === 0) {
    return (
      <main className="cart-page">
        <div className="container cart-page__empty">
          <div className="cart-empty">
            <div className="cart-empty__icon" aria-hidden="true"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg></div>
            <h1 className="cart-empty__title">{t('cart.empty.title')}</h1>
            <p className="cart-empty__sub">
              {t('cart.empty.sub')}
            </p>
            <Button to="/shop" size="lg">{t('cart.empty.cta')}</Button>
          </div>

          {recommended.length > 0 && (
            <section className="cart-page__recommend">
              <h2 className="cart-page__recommend-title">{t('cart.popular')}</h2>
              <ProductGrid products={recommended} columns={4} />
            </section>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="container">
        <h1 className="cart-page__title">
          {t('cart.title')} <span className="cart-page__count">({t('cart.items', { count: totalItems })})</span>
        </h1>

        <div className="cart-page__layout">

          {/* ── Line items ──────────────────── */}
          <section className="cart-items" aria-label={t('cart.itemsLabel')}>
            <div className="cart-items__header">
              <span>{t('cart.col.product')}</span>
              <span>{t('cart.col.price')}</span>
              <span>{t('cart.col.qty')}</span>
              <span>{t('cart.col.subtotal')}</span>
              <span />
            </div>

            {items.map(item => (
              <article key={item.id} className="cart-item">
                {/* Image */}
                <Link to={item.href || `/product/${item.id}`} className="cart-item__img-wrap">
                  <ProductImage src={item.image} alt={item.name} category={item.category} className="cart-item__img" />
                </Link>

                {/* Info */}
                <div className="cart-item__info">
                  <span className="cart-item__brand">{item.brand}</span>
                  <Link to={item.href || `/product/${item.id}`} className="cart-item__name">{item.name}</Link>
                  {item.discount && (
                    <span className="cart-item__badge">{t('cart.discountOff', { discount: item.discount })}</span>
                  )}
                </div>

                {/* Unit price */}
                <span className="cart-item__price">{formatPrice(item.price)}</span>

                {/* Qty controls */}
                <div className="cart-item__qty">
                  <button
                    type="button"
                    className="cart-item__qty-btn"
                    onClick={() => setQty(item.id, item.qty - 1)}
                    aria-label={t('cart.decrease')}
                  >−</button>
                  <span className="cart-item__qty-val" aria-live="polite">{item.qty}</span>
                  <button
                    type="button"
                    className="cart-item__qty-btn"
                    onClick={() => setQty(item.id, item.qty + 1)}
                    disabled={item.qty >= 10}
                    aria-label={t('cart.increase')}
                  >+</button>
                </div>

                {/* Line subtotal */}
                <span className="cart-item__subtotal">
                  {formatPrice((item.price * item.qty))}
                </span>

                {/* Remove */}
                <button
                  type="button"
                  className="cart-item__remove"
                  onClick={() => removeItem(item.id)}
                  aria-label={t('cart.remove', { name: item.name })}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    aria-hidden="true">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                  </svg>
                </button>
              </article>
            ))}

            {/* Continue shopping */}
            <div className="cart-items__footer">
              <Link to="/shop" className="cart-items__continue">{t('cart.continue')}</Link>
            </div>
          </section>

          {/* ── Order summary ───────────────── */}
          <aside className="cart-summary" aria-label={t('cart.summary')}>
            <h2 className="cart-summary__title">{t('cart.summary')}</h2>

            <div className="cart-summary__rows">
              <div className="cart-summary__row">
                <span>{t('cart.subtotal', { items: t('cart.items', { count: totalItems }) })}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="cart-summary__row">
                <span>{t('cart.shipping')}</span>
                <span className={shipping === 0 ? 'cart-summary__free' : ''}>
                  {shipping === 0 ? t('cart.free') : formatPrice(shipping)}
                </span>
              </div>

              {shipping > 0 && (
                <p className="cart-summary__ship-note">
                  {t('cart.shipNote', { amount: formatPrice(SHIPPING_THRESHOLD - subtotal) })}
                </p>
              )}

              <div className="cart-summary__divider" />

              <div className="cart-summary__row cart-summary__row--total">
                <span>{t('cart.total')}</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Button
              size="lg"
              fullWidth
              onClick={() => navigate('/checkout')}
            >
              {t('cart.checkout')}
            </Button>

            <div className="cart-summary__secure">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              {t('cart.secure')}
            </div>

            {/* Accepted payment icons (decorative) */}
            <div className="cart-summary__payments">
              {['VISA', 'MC', 'AMEX', 'PP'].map(label => (
                <span key={label} className="cart-summary__payment-chip">{label}</span>
              ))}
            </div>
          </aside>
        </div>

        {/* ── Recommended ─────────────────── */}
        {recommended.length > 0 && (
          <section className="cart-page__recommend">
            <h2 className="cart-page__recommend-title">{t('cart.recommend')}</h2>
            <ProductGrid products={recommended} columns={4} />
          </section>
        )}
      </div>
    </main>
  );
}

export default Cart;
