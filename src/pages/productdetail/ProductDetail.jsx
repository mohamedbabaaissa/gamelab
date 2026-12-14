import { useState } from "react";
import { useParams, Link, Navigate, useNavigate } from "react-router-dom";
import * as productService from "../../services/productService";
import * as reviewService from "../../services/reviewService";
import useAsync from "../../hooks/useAsync";
import { PageLoading, ErrorState } from "../../components/DataState";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../auth/AuthContext";
import Rating from "../../components/Rating";
import ReviewCard from "../../components/ReviewCard";
import ProductGrid from "../../components/ProductGrid";
import Button from "../../components/Button";
import "./ProductDetail.css";
import {
  formatPrice,
  STANDARD_SHIPPING,
  EXPRESS_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
} from "../../utils/currency";
import ProductImage from "../../components/ProductImage";
import { useI18n } from "../../i18n/I18nContext";

const TRUCK = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);
const RETURN = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
  </svg>
);
const SHIELD = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
  </svg>
);

/* ── Accordion ──────────────────────────────── */
function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`pd-acc${open ? " pd-acc--open" : ""}`}>
      <button
        type="button"
        className="pd-acc__head"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="pd-acc__title">{title}</span>
        <svg
          className="pd-acc__chevron"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && <div className="pd-acc__body">{children}</div>}
    </div>
  );
}

/* ── Qty selector ───────────────────────────── */
function QtySelector({ value, onChange, max = 10 }) {
  const { t } = useI18n();
  return (
    <div className="pd-qty">
      <button
        type="button"
        className="pd-qty__btn"
        onClick={() => onChange(Math.max(1, value - 1))}
        aria-label={t('pd.qty_decrease')}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
      <span
        className="pd-qty__val"
        aria-live="polite"
        aria-label={t('pd.qty_label', { n: value })}
      >
        {value}
      </span>
      <button
        type="button"
        className="pd-qty__btn"
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label={t('pd.qty_increase')}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}

/* ── Mock specs per category ────────────────── */
// [label key, literal value | { k: value key }]
const SPECS_BY_CATEGORY = {
  mice: [
    ["connectivity", { k: "wireless" }],
    ["dpi", { k: "dpi" }],
    ["buttons", { k: "buttons" }],
    ["battery", { k: "battery_70" }],
  ],
  keyboards: [
    ["switch", { k: "switch" }],
    ["layout", { k: "layout" }],
    ["backlight", { k: "rgb" }],
    ["connectivity", { k: "usb_wireless" }],
  ],
  headsets: [
    ["driver", "53mm"],
    ["frequency", "20Hz – 20kHz"],
    ["connectivity", { k: "wireless" }],
    ["battery", { k: "battery_30" }],
  ],
  controllers: [
    ["compat", "PS5 / PC"],
    ["battery", { k: "usbc" }],
    ["features", { k: "features" }],
  ],
  monitors: [
    ["panel", { k: "panel" }],
    ["resolution", "1920×1080 / 2560×1440"],
    ["refresh", { k: "refresh" }],
    ["response", "1ms GTG"],
  ],
  "gaming-pcs": [
    ["gpu", "NVIDIA RTX 5070 Ti"],
    ["cpu", "AMD Ryzen 9 9950X"],
    ["ram", "32GB DDR5-6000"],
    ["storage", "2TB PCIe 5.0 NVMe"],
  ],
  accessories: [
    ["dimensions", "930 × 400mm"],
    ["surface", { k: "surface" }],
    ["base", { k: "base" }],
  ],
};

function buildSpecs(product, t, categoryLabel) {
  const base = [
    { label: t("pd.spec_brand"), value: product.brand },
    { label: t("pd.spec_category"), value: categoryLabel },
    { label: t("pd.spec_sku"), value: product.id.toUpperCase() },
  ];
  const extra = (SPECS_BY_CATEGORY[product.category] ?? []).map(([label, value]) => ({
    label: t(`pd.spec_${label}`),
    value: typeof value === "string" ? value : t(`pd.val_${value.k}`),
  }));
  return [...base, ...extra];
}

/* ─────────────────────────────────────────────
   ProductDetail page
───────────────────────────────────────────── */
function ProductView({ product, reviews, related }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { t, tServer, tCat, formatNumber } = useI18n();
  const categoryLabel = tCat(product.category, product.categoryLabel);

  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', body: '' });
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);

  const images = product.images?.length ? product.images : [product.image];
  const outOfStock = product.stock === 0;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart(product, qty);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(product, qty);
    navigate("/checkout");
  };

  const submitReview = async (event) => {
    event.preventDefault();
    setReviewError('');
    setReviewMessage('');
    setReviewSaving(true);
    try {
      await reviewService.create({ productId: product.id, ...reviewForm });
      setReviewForm({ rating: 5, title: '', body: '' });
      setReviewMessage(t('pd.form_thanks'));
    } catch (error) {
      setReviewError(tServer(error.message));
    } finally {
      setReviewSaving(false);
    }
  };

  const specs = buildSpecs(product, t, categoryLabel);

  return (
    <main className="pd">
      {/* ── Breadcrumb ──────────────────────── */}
      <div className="pd__breadcrumb-bar">
        <div className="container">
          <nav className="pd__breadcrumb" aria-label={t('pd.breadcrumb')}>
            <Link to="/" className="pd__bc-link">
              {t('pd.home')}
            </Link>
            <span className="pd__bc-sep" aria-hidden="true">
              /
            </span>
            <Link to="/shop" className="pd__bc-link">
              {t('pd.shop')}
            </Link>
            <span className="pd__bc-sep" aria-hidden="true">
              /
            </span>
            <Link to={`/category/${product.category}`} className="pd__bc-link">
              {categoryLabel}
            </Link>
            <span className="pd__bc-sep" aria-hidden="true">
              /
            </span>
            <span className="pd__bc-current" aria-current="page">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* ── Product main ────────────────────── */}
      <div className="container pd__main">
        {/* LEFT — images */}
        <div className="pd__gallery">
          {/* Main image */}
          <div className="pd__img-main-wrap">
            <ProductImage
              key={activeImg}
              src={images[activeImg]?.replace("w=600", "w=900")}
              alt={product.name}
              category={product.category}
              className="pd__img-main"
              loading="eager"
            />
            {product.discount && (
              <span className="pd__img-badge">−{product.discount}%</span>
            )}
            {product.isNew && !product.discount && (
              <span className="pd__img-badge pd__img-badge--new">{t('pd.badge_new')}</span>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="pd__thumbs" role="list" aria-label={t('pd.images')}>
              {images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  className={`pd__thumb${activeImg === i ? " pd__thumb--active" : ""}`}
                  onClick={() => setActiveImg(i)}
                  aria-label={t('pd.view_image', { n: i + 1 })}
                  role="listitem"
                >
                  <ProductImage src={src} alt="" category={product.category} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT — info */}
        <div className="pd__info">
          {/* Brand + category */}
          <div className="pd__meta">
            <Link
              to={`/category/${product.category}`}
              className="pd__category-link"
            >
              {categoryLabel}
            </Link>
            <span className="pd__brand">{product.brand}</span>
          </div>

          <h1 className="pd__name">{product.name}</h1>

          {/* Rating */}
          <div className="pd__rating-row">
            <Rating
              value={product.rating}
              count={product.reviews}
              size="md"
              showValue
            />
            <button
              type="button"
              className="pd__reviews-link"
              onClick={() =>
                document
                  .getElementById("pd-reviews")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              {t('pd.reviews_link', { count: reviews.length })}
            </button>
          </div>

          {/* Pricing */}
          <div className="pd__pricing">
            <span className="pd__price">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <>
                <span className="pd__old-price">
                  {formatPrice(product.oldPrice)}
                </span>
                <span className="pd__savings">
                  {t('pd.savings', {
                    amount: formatPrice(product.oldPrice - product.price),
                    percent: product.discount ?? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100),
                  })}
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <div
            className={`pd__stock pd__stock--${outOfStock ? "out" : product.stock < 10 ? "low" : "in"}`}
          >
            {outOfStock
              ? t('pd.stock_out')
              : product.stock < 10
                ? t('pd.stock_low', { count: product.stock })
                : t('pd.stock_in')}
          </div>

          {/* Quantity + actions */}
          {!outOfStock && (
            <div className="pd__actions">
              <div className="pd__qty-row">
                <span className="pd__qty-label">{t('pd.quantity')}</span>
                <QtySelector
                  value={qty}
                  onChange={setQty}
                  max={Math.min(product.stock, 10)}
                />
              </div>

              <div className="pd__btn-row">
                <Button
                  size="lg"
                  fullWidth
                  onClick={handleAddToCart}
                  className={addedToCart ? "pd__add-btn--added" : ""}
                >
                  {addedToCart ? t('pd.added') : t('pd.add_to_cart')}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  fullWidth
                  onClick={handleBuyNow}
                >
                  {t('pd.buy_now')}
                </Button>
              </div>

              <button
                type="button"
                className={`pd__wishlist-btn${wishlisted ? " pd__wishlist-btn--active" : ""}`}
                onClick={() => setWishlisted((w) => !w)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill={wishlisted ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                {wishlisted ? t('pd.wishlist_saved') : t('pd.wishlist_add')}
              </button>
            </div>
          )}

          {outOfStock && (
            <div className="pd__oos-msg">
              {t('pd.unavailable')}
            </div>
          )}

          {/* Trust badges */}
          <div className="pd__trust">
            {[
              {
                icon: TRUCK,
                text: t('pd.trust_shipping', { amount: formatPrice(FREE_SHIPPING_THRESHOLD) }),
              },
              { icon: RETURN, text: t('pd.trust_returns') },
              { icon: SHIELD, text: t('pd.trust_warranty') },
            ].map(({ icon, text }) => (
              <span key={text} className="pd__trust-badge">
                {icon} {text}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs / Accordions ───────────────── */}
      <div className="container pd__details">
        <Accordion title={t('pd.tab_description')} defaultOpen>
          <p className="pd__desc-text">{product.description}</p>
          {product.tags?.length > 0 && (
            <div className="pd__tags">
              {product.tags.map((tag) => (
                <span key={tag} className="pd__tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </Accordion>

        <Accordion title={t('pd.tab_specs')}>
          <table className="pd__spec-table">
            <tbody>
              {specs.map(({ label, value }) => (
                <tr key={label} className="pd__spec-row">
                  <th className="pd__spec-label">{label}</th>
                  <td className="pd__spec-value">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Accordion>

        <Accordion title={t('pd.tab_shipping')}>
          <div className="pd__shipping-grid">
            <div className="pd__shipping-item">
              <strong>{t('pd.ship_standard_title')}</strong>
              <p>
                {t('pd.ship_standard', {
                  price: formatPrice(STANDARD_SHIPPING),
                  threshold: formatPrice(FREE_SHIPPING_THRESHOLD),
                })}
              </p>
            </div>
            <div className="pd__shipping-item">
              <strong>{t('pd.ship_express_title')}</strong>
              <p>{t('pd.ship_express', { price: formatPrice(EXPRESS_SHIPPING) })}</p>
            </div>
            <div className="pd__shipping-item">
              <strong>{t('pd.ship_returns_title')}</strong>
              <p>{t('pd.ship_returns')}</p>
            </div>
            <div className="pd__shipping-item">
              <strong>{t('pd.ship_warranty_title')}</strong>
              <p>{t('pd.ship_warranty')}</p>
            </div>
          </div>
        </Accordion>

        {/* Reviews */}
        <div id="pd-reviews" className="pd__reviews-section">
          <div className="pd__reviews-header">
            <h2 className="pd__reviews-title">{t('pd.reviews_title')}</h2>
            {reviews.length > 0 && (
              <div className="pd__reviews-summary">
                <span className="pd__reviews-score">{product.rating}</span>
                <div>
                  <Rating value={product.rating} size="md" />
                  <span className="pd__reviews-count">
                    {t('pd.reviews_count', { count: product.reviews, n: formatNumber(product.reviews) })}
                  </span>
                </div>
              </div>
            )}
          </div>

          {reviews.length > 0 ? (
            <div className="pd__reviews-grid">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <p className="pd__reviews-empty">
              {t('pd.reviews_empty')}
            </p>
          )}
          {user?.role === 'user' ? (
            <form className="pd-review-form" onSubmit={submitReview}>
              <h3>{t('pd.form_title')}</h3>
              <label>{t('pd.form_rating')}<select value={reviewForm.rating} onChange={(event) => setReviewForm((form) => ({ ...form, rating: Number(event.target.value) }))}><option value={5}>{t('pd.rating_5')}</option><option value={4}>{t('pd.rating_4')}</option><option value={3}>{t('pd.rating_3')}</option><option value={2}>{t('pd.rating_2')}</option><option value={1}>{t('pd.rating_1')}</option></select></label>
              <label>{t('pd.form_review_title')}<input required maxLength={120} value={reviewForm.title} onChange={(event) => setReviewForm((form) => ({ ...form, title: event.target.value }))} /></label>
              <label>{t('pd.form_body')}<textarea required minLength={10} maxLength={3000} rows={4} value={reviewForm.body} onChange={(event) => setReviewForm((form) => ({ ...form, body: event.target.value }))} /></label>
              {reviewError && <p role="alert">{reviewError}</p>}
              {reviewMessage && <p role="status">{reviewMessage}</p>}
              <Button type="submit" disabled={reviewSaving}>{reviewSaving ? t('pd.form_submitting') : t('pd.form_submit')}</Button>
            </form>
          ) : (
            <p className="pd__reviews-empty"><Link to="/login">{t('pd.signin_link')}</Link>{t('pd.signin_suffix')}</p>
          )}
        </div>
      </div>

      {/* ── Related products ────────────────── */}
      {related.length > 0 && (
        <section className="pd__related">
          <div className="container">
            <div className="pd__related-header">
              <h2 className="pd__related-title">{t('pd.related_title')}</h2>
              <Link
                to={`/category/${product.category}`}
                className="pd__related-link"
              >
                {t('pd.related_all', { category: categoryLabel })}
              </Link>
            </div>
            <ProductGrid products={related} columns={4} />
          </div>
        </section>
      )}
    </main>
  );
}

/* Loads product, its reviews and related products through the services */
function ProductDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  const { data, loading, error, reload } = useAsync(async () => {
    const [products, reviews] = await Promise.all([
      productService.list(),
      reviewService.listByProduct(id),
    ]);
    const product = products.find((p) => p.id === id) ?? null;
    const related = product
      ? productService
          .selectByCategory(products, product.category)
          .filter((p) => p.id !== id)
          .slice(0, 4)
      : [];
    return { product, reviews, related };
  }, [id]);

  if (loading) return <PageLoading label={t('pd.loading')} />;
  if (error)
    return (
      <main>
        <ErrorState error={error} onRetry={reload} />
      </main>
    );
  if (!data.product) return <Navigate to="/shop" replace />;
  return (
    <ProductView
      key={id}
      product={data.product}
      reviews={data.reviews}
      related={data.related}
    />
  );
}

export default ProductDetail;
