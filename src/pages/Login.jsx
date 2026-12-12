import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../auth/AuthContext';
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

  const update = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email or username is required.';
    if (!form.password) next.password = 'Password is required.';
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
      setNotice(err.message || 'Sign-in failed. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">GameLab Account</span>
        <h2 className="auth__visual-title">Level up your <span>setup</span>.</h2>
        <p className="auth__visual-text">
          Sign in to track orders, save your favourite gear and check out faster.
        </p>
        <ul className="auth__perks">
          <li><IconCheck /> Fast, saved checkout details</li>
          <li><IconCheck /> Order tracking in one place</li>
          <li><IconCheck /> Early access to deals</li>
        </ul>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <h1 className="auth__title">Welcome back</h1>
          <p className="auth__subtitle">Log in to your GameLab account.</p>

          <form className="auth__form" onSubmit={handleSubmit} noValidate>
            <div className={`field ${errors.email ? 'field--error' : ''}`}>
              <label className="field__label" htmlFor="login-email">Email or username</label>
              <input
                id="login-email"
                className="field__input"
                type="text"
                autoComplete="username"
                placeholder="you@example.com"
                value={form.email}
                onChange={update('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-err' : undefined}
              />
              {errors.email && <p className="field__error" id="login-email-err">{errors.email}</p>}
            </div>

            <div className={`field ${errors.password ? 'field--error' : ''}`}>
              <label className="field__label" htmlFor="login-password">Password</label>
              <div className="field__control">
                <input
                  id="login-password"
                  className="field__input field__input--pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={update('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-pw-err' : undefined}
                />
                <button
                  type="button"
                  className="field__toggle"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="field__error" id="login-pw-err">{errors.password}</p>}
            </div>

            <div className="auth__row">
              <span />
              <Link to="/forgot-password" className="auth__link">Forgot password?</Link>
            </div>

            {notice && <p className="auth__notice" role="alert">{notice}</p>}

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
              {submitting ? 'Signing in…' : 'Login'}
            </Button>
          </form>

          <p className="auth__switch">
            New to GameLab? <Link to="/register" className="auth__link">Create Account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
