import { useI18n } from '../i18n/I18nContext';
import './Rating.css';

/**
 * Rating — displays a star rating with optional review count
 *
 * @param {number}  value        — rating value (0–5, supports decimals)
 * @param {number}  max          — max stars (default 5)
 * @param {number}  count        — number of reviews (optional)
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} showValue    — show numeric value next to stars
 * @param {boolean} interactive  — enable click-to-rate
 * @param {function} onChange    — called with new rating value (interactive mode)
 */
function Rating({
  value = 0,
  max = 5,
  count,
  size = 'md',
  showValue = false,
  interactive = false,
  onChange,
  className = '',
}) {
  const { t, formatNumber } = useI18n();
  const stars = Array.from({ length: max }, (_, i) => {
    const filled = value - i;
    if (filled >= 1)  return 'full';
    if (filled >= 0.5) return 'half';
    return 'empty';
  });

  const handleClick = (starIndex) => {
    if (interactive && onChange) {
      onChange(starIndex + 1);
    }
  };

  const handleKey = (e, starIndex) => {
    if (!interactive) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange?.(starIndex + 1);
    }
  };

  return (
    <span
      className={`rating rating--${size} ${interactive ? 'rating--interactive' : ''} ${className}`}
      aria-label={count != null ? t('rating.ariaReviews', { value, max, count }) : t('rating.aria', { value, max })}
      role={interactive ? 'group' : undefined}
    >
      {/* Stars */}
      <span className="rating__stars" aria-hidden="true">
        {stars.map((type, i) => (
          <span
            key={i}
            className={`rating__star rating__star--${type}`}
            onClick={() => handleClick(i)}
            onKeyDown={(e) => handleKey(e, i)}
            tabIndex={interactive ? 0 : undefined}
            role={interactive ? 'button' : undefined}
            aria-label={interactive ? t('rating.rate', { n: i + 1, max }) : undefined}
          >
            {type === 'full' && <FullStar />}
            {type === 'half' && <HalfStar />}
            {type === 'empty' && <EmptyStar />}
          </span>
        ))}
      </span>

      {/* Numeric value */}
      {showValue && (
        <span className="rating__value">{value.toFixed(1)}</span>
      )}

      {/* Review count */}
      {count != null && (
        <span className="rating__count">({formatNumber(count)})</span>
      )}
    </span>
  );
}

/* ── SVG star shapes ──────────────────────── */

function FullStar() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
    </svg>
  );
}

function HalfStar() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <defs>
        <linearGradient id="half-grad">
          <stop offset="50%" stopColor="currentColor" />
          <stop offset="50%" stopColor="transparent" stopOpacity="1" />
        </linearGradient>
      </defs>
      <path
        fill="url(#half-grad)"
        stroke="currentColor"
        strokeWidth="0.5"
        d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
      />
    </svg>
  );
}

function EmptyStar() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
    </svg>
  );
}

export default Rating;
