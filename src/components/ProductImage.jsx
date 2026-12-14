import { useState } from 'react';
import './ProductImage.css';

/* Soft tint + fill per category (GameLab design illustrations) */
const TONES = {
  mice:        { bg: '#fbebe1', fill: '#f08a55' },
  keyboards:   { bg: '#e4f0ea', fill: '#4cb58c' },
  headsets:    { bg: 'color-mix(in srgb, var(--accent-base) 14%, #fff)', fill: 'color-mix(in srgb, var(--accent-base) 72%, #fff)' },
  controllers: { bg: 'color-mix(in srgb, var(--accent-base) 14%, #fff)', fill: 'color-mix(in srgb, var(--accent-base) 72%, #fff)' },
  monitors:    { bg: '#e3edfb', fill: '#5b8def' },
  'gaming-pcs':{ bg: '#f2f2f5', fill: '#cfcfd6' },
  accessories: { bg: '#fbe6ee', fill: '#e8719b' },
};

function Art({ category }) {
  const { fill } = TONES[category] ?? TONES.accessories;
  const common = {
    viewBox: '0 0 200 200', fill: 'none', stroke: '#0b0b0f', strokeWidth: 3,
    strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'pimg__svg',
  };
  switch (category) {
    case 'controllers':
      return (
        <svg {...common}>
          <path d="M62 72h76a36 36 0 0 1 35 43l-7 27a15 15 0 0 1-26 5l-13-19H73l-13 19a15 15 0 0 1-26-5l-7-27a36 36 0 0 1 35-43Z" style={{ fill }} />
          <path d="M68 96v18M59 105h18" /><circle cx="132" cy="98" r="5" /><circle cx="145" cy="112" r="5" />
        </svg>
      );
    case 'headsets':
      return (
        <svg {...common}>
          <path d="M48 118v-16a52 52 0 0 1 104 0v16" />
          <rect x="34" y="104" width="30" height="54" rx="14" style={{ fill }} />
          <rect x="136" y="104" width="30" height="54" rx="14" style={{ fill }} />
          <path d="M50 158q0 18 30 18" />
        </svg>
      );
    case 'keyboards':
      return (
        <svg {...common}>
          <rect x="14" y="60" width="172" height="84" rx="14" style={{ fill }} />
          <path strokeWidth="6" d="M34 82h6M52 82h6M70 82h6M88 82h6M106 82h6M124 82h6M142 82h6M160 82h6M34 102h6M52 102h6M70 102h6M88 102h6M106 102h6M124 102h6M142 102h6M160 102h6M56 122h88" />
        </svg>
      );
    case 'mice':
      return (
        <svg {...common}>
          <rect x="62" y="30" width="76" height="140" rx="38" style={{ fill }} />
          <path d="M100 30v54M62 84h76" /><rect x="95" y="46" width="10" height="22" rx="5" fill="#fff" />
        </svg>
      );
    case 'monitors':
      return (
        <svg {...common}>
          <rect x="22" y="38" width="156" height="100" rx="10" style={{ fill }} />
          <path d="M100 138v20M70 164h60" />
        </svg>
      );
    case 'gaming-pcs':
      return (
        <svg {...common}>
          <rect x="56" y="24" width="88" height="152" rx="12" style={{ fill }} />
          <circle cx="100" cy="76" r="22" /><circle cx="100" cy="76" r="5" /><path d="M76 138h48M76 152h48" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="76" y="24" width="48" height="90" rx="24" style={{ fill }} />
          <path d="M58 98a42 42 0 0 0 84 0M100 140v28M72 170h56M76 56h48M76 72h48" />
        </svg>
      );
  }
}

/**
 * <ProductImage> — the product photo, with a clean line-art illustration
 * as the fallback when there is no image or it fails to load.
 */
function ProductImage({ src, alt = '', category, className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const { bg } = TONES[category] ?? TONES.accessories;
    return (
      <div className={`pimg ${className}`} style={{ background: bg }} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        <span className="pimg__disc" aria-hidden="true" />
        <Art category={category} />
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} loading={loading} onError={() => setFailed(true)} />;
}

export default ProductImage;
