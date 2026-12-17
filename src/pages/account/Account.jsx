import { useState } from 'react';
import { useI18n } from '../../i18n/I18nContext';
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
const ROLES = ['admin', 'employee', 'user'];
const STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const { t, tServer } = useI18n();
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
    if (form.name.trim().length < 2) next.name = t('account.err.name');
    if (!EMAIL_RE.test(form.email.trim())) next.email = t('account.err.email');
    if (changingEmail && !form.currentPassword) next.currentPassword = t('account.err.currentPasswordEmail');
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await updateProfile({ name: form.name, email: form.email, phone: form.phone, ...(changingEmail ? { currentPassword: form.currentPassword } : {}) });
      setForm((f) => ({ ...f, currentPassword: '' }));
      setMessage({ kind: 'ok', text: t('account.saved') });
    } catch (err) {
      setMessage({ kind: 'error', text: tServer(err.message) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="account__card auth__form" onSubmit={submit} noValidate>
      <h2 className="account__h2">{t('account.details')}</h2>
      <div className={`field ${errors.name ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor="acc-name">{t('account.fullName')}</label>
        <input id="acc-name" className="field__input" value={form.name} onChange={update('name')} />
        {errors.name && <p className="field__error">{errors.name}</p>}
      </div>
      <div className={`field ${errors.email ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor="acc-email">{t('account.email')}</label>
        <input id="acc-email" type="email" className="field__input" value={form.email} onChange={update('email')} />
        {errors.email && <p className="field__error">{errors.email}</p>}
      </div>
      {changingEmail && (
        <div className={`field ${errors.currentPassword ? 'field--error' : ''}`}>
          <label className="field__label" htmlFor="acc-current-password">{t('account.currentPasswordEmail')}</label>
          <input id="acc-current-password" type="password" autoComplete="current-password" className="field__input" value={form.currentPassword} onChange={update('currentPassword')} />
          {errors.currentPassword && <p className="field__error">{errors.currentPassword}</p>}
        </div>
      )}
      <div className="field">
        <label className="field__label" htmlFor="acc-phone">{t('account.phone')}</label>
        <input id="acc-phone" type="tel" className="field__input" value={form.phone} onChange={update('phone')} />
      </div>
      {message.text && (
        <p className={message.kind === 'error' ? 'account__error' : 'auth__notice'} role={message.kind === 'error' ? 'alert' : 'status'}>{message.text}</p>
      )}
      <Button type="submit" variant="primary" disabled={saving}>{saving ? t('account.saving') : t('account.save')}</Button>
    </form>
  );
}

function PasswordForm() {
  const { changePassword } = useAuth();
  const { t, tServer } = useI18n();
  const [form, setForm] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setError(''); setDone(false); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.current) return setError(t('account.err.currentPassword'));
    if (form.next.length < 8 || !/\d/.test(form.next) || !/[A-Za-z]/.test(form.next)) {
      return setError(t('account.err.newPassword'));
    }
    if (form.next !== form.confirm) return setError(t('account.err.mismatch'));
    setSaving(true);
    try {
      await changePassword({ current: form.current, next: form.next });
      setForm({ current: '', next: '', confirm: '' });
      setDone(true);
    } catch (err) {
      setError(tServer(err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="account__card auth__form" onSubmit={submit} noValidate>
      <h2 className="account__h2">{t('account.changePassword')}</h2>
      <div className="field">
        <label className="field__label" htmlFor="pw-current">{t('account.currentPassword')}</label>
        <input id="pw-current" type="password" autoComplete="current-password" className="field__input" value={form.current} onChange={update('current')} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="pw-next">{t('account.newPassword')}</label>
        <input id="pw-next" type="password" autoComplete="new-password" className="field__input" value={form.next} onChange={update('next')} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="pw-confirm">{t('account.confirmPassword')}</label>
        <input id="pw-confirm" type="password" autoComplete="new-password" className="field__input" value={form.confirm} onChange={update('confirm')} />
      </div>
      {error && <p className="account__error" role="alert">{error}</p>}
      {done && <p className="auth__notice" role="status">{t('account.passwordUpdated')}</p>}
      <Button type="submit" variant="primary" disabled={saving}>{saving ? t('account.updating') : t('account.updatePassword')}</Button>
    </form>
  );
}

function MyOrders() {
  const { t, formatDate } = useI18n();
  const { data: orders, loading, error, reload } = useAsync(() => orderService.listMine(), []);

  return (
    <section className="account__card" aria-labelledby="orders-title">
      <h2 className="account__h2" id="orders-title">{t('account.orders')}</h2>
      {loading && <InlineLoading label={t('account.ordersLoading')} />}
      {error && <ErrorState inline error={error} onRetry={reload} />}
      {orders && orders.length === 0 && (
        <p className="account__muted">{t('account.noOrders')} <Link to="/shop" className="auth__link">{t('account.startShopping')}</Link></p>
      )}
      {orders && orders.length > 0 && (
        <ul className="account__orders">
          {orders.map((o) => (
            <li key={o.id} className="account__order">
              <div className="account__order-head">
                <strong>#{o.id}</strong>
                <span className={`account__status account__status--${o.status}`}>{STATUSES.includes(o.status) ? t(`account.status.${o.status}`) : o.status}</span>
              </div>
              <p className="account__muted">{formatDate(`${o.date}T00:00:00Z`, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} · {t('account.items', { count: o.items.length })}</p>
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
  const { t } = useI18n();

  const signOut = async () => { await logout(); navigate('/', { replace: true }); };

  return (
    <main className="account">
      <div className="container account__inner">
        <header className="account__head">
          <div>
            <span className="account__role">{ROLES.includes(user.role) ? t(`account.role.${user.role}`) : user.role}</span>
            <h1 className="account__title">{t('account.hi', { name: user.name.split(' ')[0] })}</h1>
            <p className="account__muted">{user.email}</p>
          </div>
          <div className="account__actions">
            {isStaff && <Link to="/scott"><Button variant="primary">{t('account.dashboard')}</Button></Link>}
            <Button variant="outline" onClick={signOut}>{t('account.signOut')}</Button>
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
