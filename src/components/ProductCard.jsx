import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Rating from './Rating';
import './ProductCard.css';
import { formatPrice } from '../utils/currency';
import ProductImage from './ProductImage';
import { DealTimer, useDealCountdown } from './DealTimer';
import { useI18n } from '../i18n/I18nContext';

function ProductCard({ product, onAddToCart, onToggleWishlist, isWishlisted = false }) {
  const [added, setAdded] = useState(false);
  const cart = useCart();
  const { t, tCat } = useI18n();

  const {
    id, name, brand, category, categoryLabel,
    price, oldPrice, discount, dealEndsAt,
    rating, reviews, stock, image, isNew,
  } = product;

  const outOfStock = stock === 0;
  const countdown = useDealCountdown(dealEndsAt);
  const saleEnded = countdown.expired;
  const activeDiscount = saleEnded ? 0 : discount;
  const activePrice = saleEnded ? (oldPrice || price) : price;
  const activeOldPrice = saleEnded ? null : oldPrice;
  const cartProduct = saleEnded ? { ...product, price: activePrice, oldPrice: null, discount: 0, dealEndsAt: null } : product;

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    if (onAddToCart) onAddToCart(cartProduct);
    else cart.addToCart(cartProduct, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleWishlist?.(id);
  };

  return (
    <article className="pc">
      <div className="pc__image-wrap">
        <Link to={`/product/${id}`} className="pc__image-link" tabIndex={-1} aria-hidden="true">
        <ProductImage src={image} alt={name} category={category} className="pc__image" />
        {activeDiscount > 0 && <span className="pc__badge pc__badge--discount">−{activeDiscount}%</span>}
        {activeDiscount > 0 && <DealTimer countdown={countdown} className="pc__badge pc__badge--timer" />}
        {isNew && !activeDiscount && <span className="pc__badge pc__badge--new">{t('pc.new')}</span>}
        {outOfStock && (
          <div className="pc__oos-overlay"><span>{t('pc.outOfStock')}</span></div>
        )}
        </Link>
        {onToggleWishlist && (
        <button
          className={`pc__wishlist${isWishlisted ? ' pc__wishlist--active' : ''}`}
          onClick={handleWishlist}
          aria-label={isWishlisted ? t('pc.removeWish', { name }) : t('pc.addWish', { name })}
          type="button"
        >
          <svg width="18" height="18" viewBox="0 0 24 24"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
        )}
      </div>

      <div className="pc__body">
        <div className="pc__meta">
          <span className="pc__brand">{brand}</span>
          <span className="pc__dot" aria-hidden="true">·</span>
          <Link to={`/category/${category}`} className="pc__category">{tCat(category, categoryLabel)}</Link>
        </div>
        <Link to={`/product/${id}`} className="pc__name">{name}</Link>
        {rating != null && <Rating value={rating} count={reviews} size="sm" showValue />}
        <div className="pc__pricing">
          <span className="pc__price">{formatPrice(activePrice)}</span>
          {activeOldPrice && <span className="pc__old-price">{formatPrice(activeOldPrice)}</span>}
        </div>
      </div>

      <div className="pc__footer">
        <button
          className={`pc__add-btn${added ? ' pc__add-btn--added' : ''}${outOfStock ? ' pc__add-btn--oos' : ''}`}
          onClick={handleAddToCart}
          disabled={outOfStock}
          type="button"
          aria-label={outOfStock ? t('pc.outOfStockBtn') : t('pc.addToCartAria', { name })}
        >
          {outOfStock ? t('pc.outOfStockBtn') : added ? <><CheckIcon /> {t('pc.added')}</> : <><CartIcon /> {t('pc.addToCart')}</>}
        </button>
      </div>
    </article>
  );
}

function CartIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

export default ProductCard;
