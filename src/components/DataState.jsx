import { useI18n } from '../i18n/I18nContext';
import './DataState.css';

/** Loading / error placeholders shared by storefront pages (admin has its own in AdminUI). */
export function PageLoading({ label }) {
  const { t } = useI18n();
  return (
    <main className="data-state" role="status" aria-live="polite">
      <span className="data-state__spinner" aria-hidden="true" />
      <p className="data-state__text">{label ?? t('state.loading')}</p>
    </main>
  );
}

export function InlineLoading({ label }) {
  const { t } = useI18n();
  return (
    <div className="data-state data-state--inline" role="status" aria-live="polite">
      <span className="data-state__spinner" aria-hidden="true" />
      <p className="data-state__text">{label ?? t('state.loading')}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry, inline = false }) {
  const { t, tServer } = useI18n();
  const message = error?.message ? tServer(error.message) : t('state.errorMessage');
  return (
    <div className={`data-state data-state--error${inline ? ' data-state--inline' : ''}`} role="alert">
      <p className="data-state__title">{t('state.errorTitle')}</p>
      <p className="data-state__text">{message}</p>
      {onRetry && <button type="button" className="data-state__retry" onClick={onRetry}>{t('state.retry')}</button>}
    </div>
  );
}
