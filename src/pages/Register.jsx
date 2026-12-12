import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../auth/AuthContext';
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
const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const { register } = useAuth();

  const strength = scorePassword(form.password);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    else if (!/\d/.test(form.password) || !/[A-Za-z]/.test(form.password))
      next.password = 'Include at least one letter and one number.';
    if (!form.confirm) next.confirm = 'Please confirm your password.';
    else if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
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
      setServerError(err.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">Join GameLab</span>
        <h2 className="auth__visual-title">Your next <span>upgrade</span> starts here.</h2>
        <p className="auth__visual-text">
          Create an account to unlock a smoother way to shop premium gaming gear.
        </p>
        <ul className="auth__perks">
          <li><IconCheck /> Free account, no commitment</li>
          <li><IconCheck /> Track every order</li>
          <li><IconCheck /> Member-only offers</li>
        </ul>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          {done ? (
            <>
              <h1 className="auth__title">You're all set</h1>
              <p className="auth__subtitle">
                Welcome, {form.name.trim().split(' ')[0]}! Your account has been created and you are signed in.
              </p>
              <p className="auth__switch">
                <Link to="/account" className="auth__link">Go to my account</Link>
                {' · '}
                <Link to="/shop" className="auth__link">Continue shopping</Link>
              </p>
            </>
          ) : (
            <>
              <h1 className="auth__title">Create your account</h1>
              <p className="auth__subtitle">It only takes a minute.</p>

              <form className="auth__form" onSubmit={handleSubmit} noValidate>
                <div className={`field ${errors.name ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-name">Full name</label>
                  <input
                    id="reg-name" className="field__input" type="text" autoComplete="name"
                    placeholder="Jane Doe" value={form.name} onChange={update('name')}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <p className="field__error">{errors.name}</p>}
                </div>

                <div className={`field ${errors.email ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-email">Email</label>
                  <input
                    id="reg-email" className="field__input" type="email" autoComplete="email"
                    placeholder="you@example.com" value={form.email} onChange={update('email')}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <p className="field__error">{errors.email}</p>}
                </div>

                <div className={`field ${errors.password ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-password">Password</label>
                  <div className="field__control">
                    <input
                      id="reg-password" className="field__input field__input--pw"
                      type={showPw ? 'text' : 'password'} autoComplete="new-password"
                      placeholder="At least 8 characters" value={form.password}
                      onChange={update('password')} aria-invalid={Boolean(errors.password)}
                    />
                    <button
                      type="button" className="field__toggle"
                      onClick={() => setShowPw((s) => !s)}
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                    >
                      {showPw ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password && <p className="field__error">{errors.password}</p>}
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
                      <span className="strength__label">Strength: {STRENGTH_LABELS[strength]}</span>
                    </div>
                  )}
                </div>

                <div className={`field ${errors.confirm ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="reg-confirm">Confirm password</label>
                  <input
                    id="reg-confirm" className="field__input"
                    type={showPw ? 'text' : 'password'} autoComplete="new-password"
                    placeholder="Re-enter your password" value={form.confirm}
                    onChange={update('confirm')} aria-invalid={Boolean(errors.confirm)}
                  />
                  {errors.confirm && <p className="field__error">{errors.confirm}</p>}
                </div>

                {serverError && <p className="auth__notice" role="alert">{serverError}</p>}

                <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                  {submitting ? 'Creating account…' : 'Create Account'}
                </Button>
              </form>

              <p className="auth__switch">
                Already have an account? <Link to="/login" className="auth__link">Login</Link>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default Register;
