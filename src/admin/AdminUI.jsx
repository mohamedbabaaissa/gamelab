import { useEffect } from 'react';
import { IconClose } from './icons';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="adm-pagehead">
      <div className="adm-pagehead__text">
        <h1 className="adm-pagehead__title">{title}</h1>
        {subtitle && <p className="adm-pagehead__sub">{subtitle}</p>}
      </div>
      {actions && <div className="adm-pagehead__actions">{actions}</div>}
    </header>
  );
}

export function StatusBadge({ tone = 'neutral', children }) {
  return <span className={`adm-badge adm-badge--${tone}`}>{children}</span>;
}

export function Modal({ title, onClose, children, footer, wide = false }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="adm-modal" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`adm-modal__dialog${wide ? ' adm-modal__dialog--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal__head">
          <h2>{title}</h2>
          <button type="button" className="adm-iconbtn" onClick={onClose} aria-label="Close dialog"><IconClose /></button>
        </div>
        <div className="adm-modal__body">{children}</div>
        {footer && <div className="adm-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Stars({ value }) {
  return (
    <span className="adm-stars" aria-label={`${value} out of 5`}>
      {'★'.repeat(value)}<span className="adm-stars__off">{'★'.repeat(5 - value)}</span>
    </span>
  );
}

/* ── Loading / error / action feedback (shared by all admin pages) ── */
export function AdminLoading({ label = 'Loading…' }) {
  return (
    <div className="adm-state" role="status" aria-live="polite">
      <span className="adm-state__spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function AdminError({ error, onRetry }) {
  return (
    <div className="adm-state adm-state--error" role="alert">
      <strong>We couldn't load this.</strong>
      <p>{error?.message || 'Something went wrong.'}</p>
      {onRetry && <button type="button" className="adm-btn" onClick={onRetry}>Try again</button>}
    </div>
  );
}

/** Shows the loading / error state, or renders children once data is there. */
export function AsyncBoundary({ query, label, children }) {
  if (query.loading && !query.data) return <AdminLoading label={label} />;
  if (query.error) return <AdminError error={query.error} onRetry={query.reload} />;
  return children;
}

/** Red banner for a failed action (save, delete…). */
export function ActionError({ message, onClose }) {
  if (!message) return null;
  return (
    <p className="adm-alert adm-alert--danger" role="alert">
      <span>{message}</span>
      {onClose && <button type="button" className="adm-iconbtn" onClick={onClose} aria-label="Dismiss"><IconClose /></button>}
    </p>
  );
}
