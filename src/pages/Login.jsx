import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import './Auth.css';

const IconCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { t, tServer } = useI18n();
  const msg = (m) => (m.startsWith('auth.') ? t(m) : tServer(m));

  const update = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'auth.login.errIdentifier';
    if (!form.password) next.password = 'auth.login.errPassword';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      setNotice('');
      return;
    }
    setSubmitting(true);
    setNotice('');
    try {
      // On success the route guard (GuestOnly) redirects: staff → dashboard, customers → their account.
      await login(form.email, form.password);
    } catch (err) {
      setNotice(err.message || 'auth.login.failed');
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">{t('auth.accountTag')}</span>
        <h2 className="auth__visual-title">{t('auth.login.heroPre')} <span>{t('auth.login.heroEm')}</span>{t('auth.login.heroPost')}</h2>
        <p className="auth__visual-text">
          {t('auth.login.heroText')}
        </p>
        <ul className="auth__perks">
          <li><IconCheck /> {t('auth.login.perk1')}</li>
          <li><IconCheck /> {t('auth.login.perk2')}</li>
          <li><IconCheck /> {t('auth.login.perk3')}</li>
        </ul>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <h1 className="auth__title">{t('auth.login.title')}</h1>
          <p className="auth__subtitle">{t('auth.login.subtitle')}</p>

          <form className="auth__form" onSubmit={handleSubmit} noValidate>
            <div className={`field ${errors.email ? 'field--error' : ''}`}>
              <label className="field__label" htmlFor="login-email">{t('auth.login.identifier')}</label>
              <input
                id="login-email"
                className="field__input"
                type="text"
                autoComplete="username"
                placeholder={t('auth.emailPlaceholder')}
                value={form.email}
                onChange={update('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-err' : undefined}
              />
              {errors.email && <p className="field__error" id="login-email-err">{t(errors.email)}</p>}
            </div>

            <div className={`field ${errors.password ? 'field--error' : ''}`}>
              <label className="field__label" htmlFor="login-password">{t('auth.password')}</label>
              <div className="field__control">
                <input
                  id="login-password"
                  className="field__input field__input--pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={t('auth.login.passwordPlaceholder')}
                  value={form.password}
                  onChange={update('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-pw-err' : undefined}
                />
                <button
                  type="button"
                  className="field__toggle"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  {showPw ? t('auth.hide') : t('auth.show')}
                </button>
              </div>
              {errors.password && <p className="field__error" id="login-pw-err">{t(errors.password)}</p>}
            </div>

            <div className="auth__row">
              <span />
              <Link to="/forgot-password" className="auth__link">{t('auth.login.forgot')}</Link>
            </div>

            {notice && <p className="auth__notice" role="alert">{msg(notice)}</p>}

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
              {submitting ? t('auth.login.submitting') : t('auth.login.submit')}
            </Button>
          </form>

          <p className="auth__switch">
            {t('auth.login.newTo')} <Link to="/register" className="auth__link">{t('auth.login.create')}</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
