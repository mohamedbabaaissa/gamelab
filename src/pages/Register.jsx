import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../auth/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import './Auth.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const IconCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

function scorePassword(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const { register } = useAuth();
  const { t, tServer } = useI18n();
  const msg = (m) => (m.startsWith('auth.') ? t(m) : tServer(m));

  const strength = scorePassword(form.password);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'auth.register.errName';
    if (!form.email.trim()) next.email = 'auth.register.errEmail';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'auth.errValidEmail';
    if (!form.password) next.password = 'auth.register.errPasswordRequired';
    else if (form.password.length < 8) next.password = 'auth.register.errPasswordShort';
    else if (!/\d/.test(form.password) || !/[A-Za-z]/.test(form.password))
      next.password = 'auth.register.errPasswordMix';
    if (!form.confirm) next.confirm = 'auth.register.errConfirm';
    else if (form.confirm !== form.password) next.confirm = 'auth.register.errMismatch';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length !== 0) return;
    setSubmitting(true);
    setServerError('');
    try {
      // New accounts are always normal users — the role is decided by the server, never by this form.
      await register({ name: form.name, email: form.email, password: form.password });
      setDone(true);
    } catch (err) {
      setServerError(err.message || 'auth.register.failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">{t('auth.register.tag')}</span>
        <h2 className="auth__visual-title">{t('auth.register.heroPre')} <span>{t('auth.register.heroEm')}</span>{t('auth.register.heroPost')}</h2>
        <p className="auth__visual-text">
          {t('auth.register.heroText')}
        </p>
        <ul className="auth__perks">
          <li><IconCheck /> {t('auth.register.perk1')}</li>
          <li><IconCheck /> {t('auth.register.perk2')}</li>
          <li><IconCheck /> {t('auth.register.perk3')}</li>
        </ul>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          {done ? (
            <>
              <h1 className="auth__title">{t('auth.register.doneTitle')}</h1>
              <p className="auth__subtitle">
                {t('auth.register.doneText', { name: form.name.trim().split(' ')[0] })}
              </p>
              <p className="auth__switch">
                <Link to="/account" className="auth__link">{t('auth.register.goAccount')}</Link>
                {' · '}
                <Link to="/shop" className="auth__link">{t('auth.register.continueShopping')}</Link>
              </p>
            </>
          ) : (
            <>
              <h1 className="auth__title">{t('auth.register.title')}</h1>
              <p className="auth__subtitle">{t('auth.register.subtitle')}</p>

              <form className="auth__form" onSubmit={handleSubmit} noValidate>
                <div className={`field ${errors.name ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-name">{t('auth.register.name')}</label>
                  <input
                    id="reg-name" className="field__input" type="text" autoComplete="name"
                    placeholder={t('auth.register.namePlaceholder')} value={form.name} onChange={update('name')}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <p className="field__error">{t(errors.name)}</p>}
                </div>

                <div className={`field ${errors.email ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-email">{t('auth.email')}</label>
                  <input
                    id="reg-email" className="field__input" type="email" autoComplete="email"
                    placeholder={t('auth.emailPlaceholder')} value={form.email} onChange={update('email')}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <p className="field__error">{t(errors.email)}</p>}
                </div>

                <div className={`field ${errors.password ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-password">{t('auth.password')}</label>
                  <div className="field__control">
                    <input
                      id="reg-password" className="field__input field__input--pw"
                      type={showPw ? 'text' : 'password'} autoComplete="new-password"
                      placeholder={t('auth.register.passwordPlaceholder')} value={form.password}
                      onChange={update('password')} aria-invalid={Boolean(errors.password)}
                    />
                    <button
                      type="button" className="field__toggle"
                      onClick={() => setShowPw((s) => !s)}
                      aria-label={showPw ? t('auth.hidePassword') : t('auth.showPassword')}
                    >
                      {showPw ? t('auth.hide') : t('auth.show')}
                    </button>
                  </div>
                  {errors.password && <p className="field__error">{t(errors.password)}</p>}
                  {form.password && (
                    <div className="strength" aria-live="polite">
                      <div className="strength__bars">
                        {[1, 2, 3, 4].map((n) => (
                          <span
                            key={n}
                            className={`strength__bar ${strength >= n ? `strength__bar--on-${strength}` : ''}`}
                          />
                        ))}
                      </div>
                      <span className="strength__label">{t('auth.register.strength', { label: t(`auth.register.strength${strength}`) })}</span>
                    </div>
                  )}
                </div>

                <div className={`field ${errors.confirm ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-confirm">{t('auth.register.confirm')}</label>
                  <input
                    id="reg-confirm" className="field__input"
                    type={showPw ? 'text' : 'password'} autoComplete="new-password"
                    placeholder={t('auth.register.confirmPlaceholder')} value={form.confirm}
                    onChange={update('confirm')} aria-invalid={Boolean(errors.confirm)}
                  />
                  {errors.confirm && <p className="field__error">{t(errors.confirm)}</p>}
                </div>

                {serverError && <p className="auth__notice" role="alert">{msg(serverError)}</p>}

                <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                  {submitting ? t('auth.register.submitting') : t('auth.register.submit')}
                </Button>
              </form>

              <p className="auth__switch">
                {t('auth.register.haveAccount')} <Link to="/login" className="auth__link">{t('auth.register.login')}</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Register;
