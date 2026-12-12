import './DataState.css';

/** Loading / error placeholders shared by storefront pages (admin has its own in AdminUI). */
export function PageLoading({ label = 'Loading…' }) {
  return (
    <main className="data-state" role="status" aria-live="polite">
      <span className="data-state__spinner" aria-hidden="true" />
      <p className="data-state__text">{label}</p>
    </main>
  );
}

export function InlineLoading({ label = 'Loading…' }) {
  return (
    <div className="data-state data-state--inline" role="status" aria-live="polite">
      <span className="data-state__spinner" aria-hidden="true" />
      <p className="data-state__text">{label}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry, inline = false }) {
  const message = error?.message || 'Something went wrong.';
  return (
    <div className={`data-state data-state--error${inline ? ' data-state--inline' : ''}`} role="alert">
      <p className="data-state__title">We couldn't load this.</p>
      <p className="data-state__text">{message}</p>
      {onRetry && <button type="button" className="data-state__retry" onClick={onRetry}>Try again</button>}
    </div>
  );
}
