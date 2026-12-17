import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import * as authService from '../services/authService';
import { useI18n } from '../i18n/I18nContext';
import './Auth.css';

const validPassword = (value) => value.length >= 8 && value.length <= 128 && /[A-Za-z]/.test(value) && /\d/.test(value);

function ResetPassword() {
  const { t, tServer } = useI18n();
  const msg = (m) => (m.startsWith('auth.') ? t(m) : tServer(m));
  // The token travels in the URL fragment (#token=...), which browsers never send to servers or other sites.
  const [token] = useState(() => new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token') || '');
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (window.location.hash) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validPassword(form.password)) {
      setError('auth.reset.errRules');
      return;
    }
    if (form.password !== form.confirm) {
      setError('auth.reset.errMismatch');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await authService.resetPassword(token, form.password);
      setDone(true);
    } catch (err) {
      setError(err.message || 'auth.errGeneric');
    } finally {
      setSubmitting(false);
    }
  };

  const update = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setError(''); };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">{t('auth.accountTag')}</span>
        <h2 className="auth__visual-title">{t('auth.reset.heroPre')} <span>{t('auth.reset.heroEm')}</span>{t('auth.reset.heroPost')}</h2>
        <p className="auth__visual-text">{t('auth.reset.heroText')}</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <h1 className="auth__title">{t('auth.reset.title')}</h1>
          {done ? (
            <>
              <p className="auth__notice" role="status">{t('auth.reset.done')}</p>
              <p className="auth__switch"><Link to="/ramona" className="auth__link">{t('auth.reset.goLogin')}</Link></p>
            </>
          ) : !token ? (
            <>
              <p className="auth__notice" role="alert">{t('auth.reset.missing')}</p>
              <p className="auth__switch"><Link to="/forgot-password" className="auth__link">{t('auth.reset.requestNew')}</Link></p>
            </>
          ) : (
            <form className="auth__form" onSubmit={handleSubmit} noValidate>
              <div className={`field ${error ? 'field--error' : ''}`}>
                <label className="field__label" htmlFor="reset-password">{t('auth.reset.newPassword')}</label>
                <div className="field__control">
                  <input
                    id="reset-password"
                    className="field__input field__input--pw"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={update('password')}
                  />
                  <button type="button" className="field__toggle" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? t('auth.hidePassword') : t('auth.showPassword')}>
                    {showPw ? t('auth.hide') : t('auth.show')}
                  </button>
                </div>
              </div>
              <div className={`field ${error ? 'field--error' : ''}`}>
                <label className="field__label" htmlFor="reset-confirm">{t('auth.reset.confirm')}</label>
                <input
                  id="reset-confirm"
                  className="field__input"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={update('confirm')}
                />
                {error && <p className="field__error" role="alert">{msg(error)}</p>}
              </div>
              <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                {submitting ? t('auth.reset.submitting') : t('auth.reset.submit')}
              </Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

export default ResetPassword;
