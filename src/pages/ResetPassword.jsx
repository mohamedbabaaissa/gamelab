import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import * as authService from '../services/authService';
import './Auth.css';

const validPassword = (value) => value.length >= 8 && value.length <= 128 && /[A-Za-z]/.test(value) && /\d/.test(value);

function ResetPassword() {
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
      setError('Use 8 to 128 characters with at least one letter and one number.');
      return;
    }
    if (form.password !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await authService.resetPassword(token, form.password);
      setDone(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const update = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setError(''); };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">GameLab Account</span>
        <h2 className="auth__visual-title">A fresh <span>start</span>.</h2>
        <p className="auth__visual-text">Choose a new password. You will be signed out everywhere else.</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <h1 className="auth__title">Choose a new password</h1>
          {done ? (
            <>
              <p className="auth__notice" role="status">Your password was changed. You can log in now.</p>
              <p className="auth__switch"><Link to="/login" className="auth__link">Go to login</Link></p>
            </>
          ) : !token ? (
            <>
              <p className="auth__notice" role="alert">This reset link is missing or incomplete. Request a new one.</p>
              <p className="auth__switch"><Link to="/forgot-password" className="auth__link">Request a new link</Link></p>
            </>
          ) : (
            <form className="auth__form" onSubmit={handleSubmit} noValidate>
              <div className={`field ${error ? 'field--error' : ''}`}>
                <label className="field__label" htmlFor="reset-password">New password</label>
                <div className="field__control">
                  <input
                    id="reset-password"
                    className="field__input field__input--pw"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={update('password')}
                  />
                  <button type="button" className="field__toggle" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <div className={`field ${error ? 'field--error' : ''}`}>
                <label className="field__label" htmlFor="reset-confirm">Confirm new password</label>
                <input
                  id="reset-confirm"
                  className="field__input"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={update('confirm')}
                />
                {error && <p className="field__error" role="alert">{error}</p>}
              </div>
              <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                {submitting ? 'Saving…' : 'Change password'}
              </Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

export default ResetPassword;
