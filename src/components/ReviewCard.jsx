import Rating from './Rating';
import { useI18n } from '../i18n/I18nContext';
import './ReviewCard.css';

/**
 * ReviewCard
 *
 * Props:
 *   review — object from data/reviews.js
 *   showProduct — boolean, shows product name pill (default false)
 */
function ReviewCard({ review, showProduct = false }) {
  const { t, formatDate } = useI18n();
  const {
    customerName,
    avatarUrl,
    rating,
    title,
    body,
    verifiedBuyer,
    helpful,
    date,
    productName,
  } = review;

  const formattedDate = formatDate(date);

  return (
    <article className="review-card">

      {/* ── Header: avatar + name + verified ── */}
      <div className="review-card__header">
        <div className="review-card__avatar-wrap">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={customerName}
              className="review-card__avatar"
              loading="lazy"
              width={40}
              height={40}
            />
          ) : (
            <div className="review-card__avatar-fallback" aria-hidden="true">
              {customerName?.[0] ?? '?'}
            </div>
          )}
        </div>

        <div className="review-card__author">
          <span className="review-card__name">{customerName}</span>

          {verifiedBuyer && (
            <span className="review-card__verified" title={t('review.verifiedTitle')}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
                  fill="none" stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t('review.verified')}
            </span>
          )}
        </div>

        <time className="review-card__date" dateTime={date}>{formattedDate}</time>
      </div>

      {/* ── Rating row ─────────────────────── */}
      <div className="review-card__rating-row">
        <Rating value={rating} size="sm" />
        {showProduct && productName && (
          <span className="review-card__product-pill">{productName}</span>
        )}
      </div>

      {/* ── Review text ────────────────────── */}
      {title && <h4 className="review-card__title">{title}</h4>}
      <p className="review-card__body">{body}</p>

      {/* ── Footer: helpful ────────────────── */}
      {helpful != null && (
        <div className="review-card__footer">
          <span className="review-card__helpful">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true">
              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/>
              <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
            </svg>
            {t('review.helpful', { count: helpful })}
          </span>
        </div>
      )}
    </article>
  );
}

export default ReviewCard;
