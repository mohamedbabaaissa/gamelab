import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { InlineLoading, ErrorState } from '../../components/DataState';
import { useAuth } from '../../auth/AuthContext';
import * as orderService from '../../services/orderService';
import useAsync from '../../hooks/useAsync';
import { formatPrice } from '../../utils/currency';
import '../Auth.css';
import './Account.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLE_LABEL = { admin: 'Administrator', employee: 'Employee', user: 'Customer' };
const STATUS_LABEL = { processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
const fmtDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '', currentPassword: '' });
  const changingEmail = form.email.trim().toLowerCase() !== String(user.email).toLowerCase();
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ kind: '', text: '' });
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
    setMessage({ kind: '', text: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (changingEmail && !form.currentPassword) next.currentPassword = 'Enter your current password to change your email.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await updateProfile({ name: form.name, email: form.email, phone: form.phone, ...(changingEmail ? { currentPassword: form.currentPassword } : {}) });
      setForm((f) => ({ ...f, currentPassword: '' }));
      setMessage({ kind: 'ok', text: 'Your details have been saved.' });
    } catch (err) {
      setMessage({ kind: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="account__card auth__form" onSubmit={submit} noValidate>
      <h2 className="account__h2">My details</h2>
      <div className={`field ${errors.name ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor="acc-name">Full name</label>
        <input id="acc-name" className="field__input" value={form.name} onChange={update('name')} />
        {errors.name && <p className="field__error">{errors.name}</p>}
      </div>
      <div className={`field ${errors.email ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor="acc-email">Email</label>
        <input id="acc-email" type="email" className="field__input" value={form.email} onChange={update('email')} />
        {errors.email && <p className="field__error">{errors.email}</p>}
      </div>
      {changingEmail && (
        <div className={`field ${errors.currentPassword ? 'field--error' : ''}`}>
          <label className="field__label" htmlFor="acc-current-password">Current password (needed to change your email)</label>
          <input id="acc-current-password" type="password" autoComplete="current-password" className="field__input" value={form.currentPassword} onChange={update('currentPassword')} />
          {errors.currentPassword && <p className="field__error">{errors.currentPassword}</p>}
        </div>
      )}
      <div className="field">
        <label className="field__label" htmlFor="acc-phone">Phone (optional)</label>
        <input id="acc-phone" type="tel" className="field__input" value={form.phone} onChange={update('phone')} />
      </div>
      {message.text && (
        <p className={message.kind === 'error' ? 'account__error' : 'auth__notice'} role={message.kind === 'error' ? 'alert' : 'status'}>{message.text}</p>
      )}
      <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
    </form>
  );
}

function PasswordForm() {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setError(''); setDone(false); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.current) return setError('Enter your current password.');
    if (form.next.length < 8 || !/\d/.test(form.next) || !/[A-Za-z]/.test(form.next)) {
      return setError('New password needs at least 8 characters, with a letter and a number.');
    }
    if (form.next !== form.confirm) return setError('The new passwords do not match.');
    setSaving(true);
    try {
      await changePassword({ current: form.current, next: form.next });
      setForm({ current: '', next: '', confirm: '' });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="account__card auth__form" onSubmit={submit} noValidate>
      <h2 className="account__h2">Change password</h2>
      <div className="field">
        <label className="field__label" htmlFor="pw-current">Current password</label>
        <input id="pw-current" type="password" autoComplete="current-password" className="field__input" value={form.current} onChange={update('current')} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="pw-next">New password</label>
        <input id="pw-next" type="password" autoComplete="new-password" className="field__input" value={form.next} onChange={update('next')} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="pw-confirm">Confirm new password</label>
        <input id="pw-confirm" type="password" autoComplete="new-password" className="field__input" value={form.confirm} onChange={update('confirm')} />
      </div>
      {error && <p className="account__error" role="alert">{error}</p>}
      {done && <p className="auth__notice" role="status">Password updated.</p>}
      <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Updating…' : 'Update password'}</Button>
    </form>
  );
}

function MyOrders() {
  const { data: orders, loading, error, reload } = useAsync(() => orderService.listMine(), []);

  return (
    <section className="account__card" aria-labelledby="orders-title">
      <h2 className="account__h2" id="orders-title">My orders</h2>
      {loading && <InlineLoading label="Loading your orders…" />}
      {error && <ErrorState inline error={error} onRetry={reload} />}
      {orders && orders.length === 0 && (
        <p className="account__muted">You haven't placed any orders yet. <Link to="/shop" className="auth__link">Start shopping</Link></p>
      )}
      {orders && orders.length > 0 && (
        <ul className="account__orders">
          {orders.map((o) => (
            <li key={o.id} className="account__order">
              <div className="account__order-head">
                <strong>#{o.id}</strong>
                <span className={`account__status account__status--${o.status}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
              </div>
              <p className="account__muted">{fmtDate(o.date)} · {o.items.length} item{o.items.length === 1 ? '' : 's'}</p>
              <p className="account__order-items">{o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</p>
              <strong>{formatPrice(o.total)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Account() {
  const { user, logout, isStaff } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => { await logout(); navigate('/', { replace: true }); };

  return (
    <main className="account">
      <div className="container account__inner">
        <header className="account__head">
          <div>
            <span className="account__role">{ROLE_LABEL[user.role] ?? user.role}</span>
            <h1 className="account__title">Hi, {user.name.split(' ')[0]}</h1>
            <p className="account__muted">{user.email}</p>
          </div>
          <div className="account__actions">
            {isStaff && <Link to="/admin"><Button variant="primary">Open dashboard</Button></Link>}
            <Button variant="outline" onClick={signOut}>Sign out</Button>
          </div>
        </header>

        <div className="account__grid">
          <ProfileForm />
          <PasswordForm />
        </div>

        <MyOrders />
      </div>
    </main>
  );
}

export default Account;
