import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import * as authService from '../services/authService';
import { useI18n } from '../i18n/I18nContext';
import './Auth.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPassword() {
  const { t, tServer } = useI18n();
  const msg = (m) => (m.startsWith('auth.') ? t(m) : tServer(m));
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError('auth.errValidEmail');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message || 'auth.errGeneric');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">{t('auth.accountTag')}</span>
        <h2 className="auth__visual-title">{t('auth.forgot.heroPre')} <span>{t('auth.forgot.heroEm')}</span>{t('auth.forgot.heroPost')}</h2>
        <p className="auth__visual-text">{t('auth.forgot.heroText')}</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <h1 className="auth__title">{t('auth.forgot.title')}</h1>
          {sent ? (
            <>
              <p className="auth__notice" role="status">
                {t('auth.forgot.sent')}
              </p>
              <p className="auth__switch"><Link to="/ramona" className="auth__link">{t('auth.backToLogin')}</Link></p>
            </>
          ) : (
            <>
              <p className="auth__subtitle">{t('auth.forgot.subtitle')}</p>
              <form className="auth__form" onSubmit={handleSubmit} noValidate>
                <div className={`field ${error ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="forgot-email">{t('auth.email')}</label>
                  <input
                    id="forgot-email"
                    className="field__input"
                    type="email"
                    autoComplete="email"
                    placeholder={t('auth.emailPlaceholder')}
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    aria-invalid={Boolean(error)}
                  />
                  {error && <p className="field__error" role="alert">{msg(error)}</p>}
                </div>
                <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                  {submitting ? t('auth.forgot.submitting') : t('auth.forgot.submit')}
                </Button>
              </form>
              <p className="auth__switch"><Link to="/ramona" className="auth__link">{t('auth.backToLogin')}</Link></p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
