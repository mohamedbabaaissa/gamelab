import { useState } from "react";
import { useParams, Link, Navigate, useNavigate } from "react-router-dom";
import * as productService from "../../services/productService";
import useAsync from "../../hooks/useAsync";
import { PageLoading, ErrorState } from "../../components/DataState";
import { useCart } from "../../context/CartContext";
import ProductGrid from "../../components/ProductGrid";
import Button from "../../components/Button";
import "./ProductDetail.css";
import { formatPrice } from "../../utils/currency";
import ProductImage from "../../components/ProductImage";
import { useI18n } from "../../i18n/I18nContext";
import { parseOptionList, colorValue, colorLabel } from "../../utils/productOptions";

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
function ProductView({ product, related }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { t, tCat } = useI18n();
  const categoryLabel = tCat(product.category, product.categoryLabel);

  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedLength, setSelectedLength] = useState('');
  const [addedToCart, setAddedToCart] = useState(false);

  const images = product.images?.length ? product.images : [product.image];
  const outOfStock = product.stock === 0;

  const handleAddToCart = () => {
    if (outOfStock || ((product.colors?.length || product.lengths?.length) && !validOptions)) return;
    addToCart({ ...product, selectedOptions: { color: selectedColor, length: selectedLength } }, qty);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (outOfStock || ((product.colors?.length || product.lengths?.length) && !validOptions)) return;
    addToCart({ ...product, selectedOptions: { color: selectedColor, length: selectedLength } }, qty);
    navigate("/checkout");
  };

  const specs = buildSpecs(product, t, categoryLabel);
  const colorChoices = parseOptionList(product.colors || []);
  const lengthChoices = parseOptionList(product.lengths || []);
  const validOptions = (!colorChoices.length || selectedColor) && (!lengthChoices.length || selectedLength);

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
            {product.brand && <span className="pd__brand">{product.brand}</span>}
          </div>

          <h1 className="pd__name">{product.name}</h1>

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
              {!!colorChoices.length && <fieldset className="pd__option pd__color-options"><legend>Choose a color</legend><div className="pd__swatches" role="radiogroup" aria-label="Choose a color">{colorChoices.map((color) => <button key={color} type="button" role="radio" aria-checked={selectedColor === color} aria-label={colorLabel(color)} title={colorLabel(color)} className={`pd__swatch${selectedColor === color ? ' pd__swatch--selected' : ''}`} style={{ '--swatch-color': colorValue(color) }} onClick={() => setSelectedColor(color)}><span /></button>)}</div>{selectedColor && <span className="pd__selected-color">{colorLabel(selectedColor)}</span>}</fieldset>}
              {!!lengthChoices.length && <fieldset className="pd__option pd__length-options"><legend>Choose a length / size</legend><div className="pd__length-choices" role="group" aria-label="Choose a length or size">{lengthChoices.map((length) => <button key={length} type="button" aria-pressed={selectedLength === length} className={`pd__length-choice${selectedLength === length ? ' pd__length-choice--selected' : ''}`} onClick={() => setSelectedLength(length)}>{length}</button>)}</div></fieldset>}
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
                  disabled={!validOptions}
                  className={addedToCart ? "pd__add-btn--added" : ""}
                >
                  {addedToCart ? t('pd.added') : t('pd.add_to_cart')}
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  fullWidth
                  onClick={handleBuyNow}
                  disabled={!validOptions}
                >
                  {t('pd.buy_now')}
                </Button>
              </div>

            </div>
          )}

          {outOfStock && (
            <div className="pd__oos-msg">
              {t('pd.unavailable')}
            </div>
          )}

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
              <p>{t('pd.ship_wilaya')}</p>
            </div>
          </div>
        </Accordion>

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

/* Loads product and related products through the services */
function ProductDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  const { data, loading, error, reload } = useAsync(async () => {
    const products = await productService.list();
    const product = products.find((p) => p.id === id) ?? null;
    const related = product
      ? productService
          .selectByCategory(products, product.category)
          .filter((p) => p.id !== id)
          .slice(0, 4)
      : [];
    return { product, related };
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
      related={data.related}
    />
  );
}

export default ProductDetail;
