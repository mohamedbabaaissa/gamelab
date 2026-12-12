import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import * as authService from '../services/authService';
import './Auth.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <aside className="auth__visual" aria-hidden="true">
        <span className="auth__visual-tag">GameLab Account</span>
        <h2 className="auth__visual-title">Back in the <span>game</span>.</h2>
        <p className="auth__visual-text">We will email you a link to choose a new password.</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__card">
          <h1 className="auth__title">Forgot your password?</h1>
          {sent ? (
            <>
              <p className="auth__notice" role="status">
                If an account exists for that email, we sent reset instructions. The link works for 30 minutes.
              </p>
              <p className="auth__switch"><Link to="/login" className="auth__link">Back to login</Link></p>
            </>
          ) : (
            <>
              <p className="auth__subtitle">Enter the email you used to sign up.</p>
              <form className="auth__form" onSubmit={handleSubmit} noValidate>
                <div className={`field ${error ? 'field--error' : ''}`}>
                  <label className="field__label" htmlFor="forgot-email">Email</label>
                  <input
                    id="forgot-email"
                    className="field__input"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    aria-invalid={Boolean(error)}
                  />
                  {error && <p className="field__error" role="alert">{error}</p>}
                </div>
                <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send reset link'}
                </Button>
              </form>
              <p className="auth__switch"><Link to="/login" className="auth__link">Back to login</Link></p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
