import { useRef, useState } from 'react';
import Turnstile from '../../components/Turnstile';
import * as orderService from '../../services/orderService';
import { Link } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nContext';
import { useCart } from '../../context/CartContext';
import Button from '../../components/Button';
import './Checkout.css';
import { formatPrice } from '../../utils/currency';
import { WILAYA_DELIVERY_RATES, deliveryPrice } from '../../utils/delivery';
import ProductImage from '../../components/ProductImage';

const WILAYAS = Object.keys(WILAYA_DELIVERY_RATES);


/* ── Field component ────────────────────────── */
function Field({ label, error, children }) {
  return (
    <div className={`co-field${error ? ' co-field--error' : ''}`}>
      <label className="co-field__label">{label}</label>
      {children}
      {error && <span className="co-field__error">{error}</span>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Checkout page
───────────────────────────────────────────── */
function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { t, tServer } = useI18n();
  const idempotencyKey = useRef(null);
  const [placing, setPlacing] = useState(false);
  const [submitError, setSubmitError] = useState('');
  // Optional Cloudflare Turnstile: only active when VITE_TURNSTILE_SITE_KEY is set at build time.
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [orderReference, setOrderReference] = useState('');

  const [placed, setPlaced] = useState(false);

  /* Form state */
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '',
    wilaya: '', commune: '', address: '', deliverTo: 'home', notes: '',
    delivery: 'standard', payment: 'cod', company: '',
  });
  const [errors, setErrors] = useState({});

  const shippingCost   = form.wilaya ? deliveryPrice(form.wilaya, form.deliverTo) : null;
  const total          = subtotal + (shippingCost ?? 0);

  if (!items.length && !placed) {
    return (
      <main className="co-page">
        <div className="container co-page__empty">
          <h1>{t('checkout.empty.title')}</h1>
          <Button to="/shop" size="lg">{t('checkout.empty.cta')}</Button>
        </div>
      </main>
    );
  }

  if (placed) {
    return (
      <main className="co-page">
        <div className="container co-success">
          <div className="co-success__icon" aria-hidden="true">✓</div>
          <h1 className="co-success__title">{t('checkout.success.title')}</h1>
          <p className="co-success__sub">
            {t('checkout.success.before', { name: form.fullName || t('checkout.success.guest') })}{' '}
            <strong>{form.phone || t('checkout.success.phoneFallback')}</strong> {t('checkout.success.after')}
          </p>
          <div className="co-success__ref">
            {t('checkout.success.reference')} <strong>{orderReference}</strong>
          </div>
          <div className="co-success__actions">
            <Button to="/shop" size="lg">{t('checkout.success.continue')}</Button>
            <Button to="/" size="lg" variant="secondary">{t('checkout.success.home')}</Button>
          </div>
        </div>
      </main>
    );
  }

  /* ── Field updater ──────────────────────────── */
  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors(er => ({ ...er, [key]: '' }));
  };

  /* ── Validation ─────────────────────────────── */
  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = t('checkout.err.fullName');
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = t('checkout.err.email');
    if (!form.phone.trim()) e.phone = t('checkout.err.phone');
    if (!form.wilaya) e.wilaya = t('checkout.err.wilaya');
    if (form.wilaya && deliveryPrice(form.wilaya, form.deliverTo) === null) e.delivery = t('checkout.delivery.unavailable');
    if (!form.commune.trim()) e.commune = t('checkout.err.commune');
    if (!form.address.trim()) e.address = t('checkout.err.address');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Only the information form is needed: we call the customer to confirm the order.
  const placeOrder = async () => {
    if (!validate() || placing) return;
    if (turnstileSiteKey && !captcha) { setSubmitError(t('checkout.err.captcha')); return; }
    setPlacing(true);
    setSubmitError('');
    try {
      idempotencyKey.current ||= globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
      const result = await orderService.placeOrder({
        idempotencyKey: idempotencyKey.current,
        hp: form.company,
        turnstileToken: captcha || undefined,
        items: items.map(({ id, qty, selectedOptions }) => ({ productId: id, qty, options: selectedOptions })),
        customer: { name: form.fullName, email: form.email, phone: form.phone },
        address: { deliverTo: form.deliverTo, delivery: form.delivery, wilaya: form.wilaya, commune: form.commune, line1: form.address, notes: form.notes },
      });
      setOrderReference(result.id);
      clearCart();
      setPlaced(true);
    } catch (err) {
      setSubmitError(tServer(err.message));
      setCaptchaReset((n) => n + 1);
    } finally {
      setPlacing(false);
    }
  };

  /* ── Order summary sidebar ────────────────── */
  const OrderSummary = () => (
    <aside className="co-summary">
      <h2 className="co-summary__title">{t('checkout.summary')}</h2>
      <div className="co-summary__items">
        {items.map(item => (
          <div key={JSON.stringify([item.id, item.selectedOptions])} className="co-summary__item">
            <div className="co-summary__item-img-wrap">
              <ProductImage src={item.image} alt={item.name} category={item.category} className="co-summary__item-img" />
              <span className="co-summary__item-qty">{item.qty}</span>
            </div>
            <div className="co-summary__item-info">
              <span className="co-summary__item-name">{item.name}</span>
              <span className="co-summary__item-brand">{item.brand}</span>
              {(item.selectedOptions?.color || item.selectedOptions?.length) && <span className="co-summary__item-brand">{[item.selectedOptions.color, item.selectedOptions.length].filter(Boolean).join(' · ')}</span>}
            </div>
            <span className="co-summary__item-price">{formatPrice((item.price * item.qty))}</span>
          </div>
        ))}
      </div>
      <div className="co-summary__rows">
        <div className="co-summary__row"><span>{t('checkout.subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
        <div className="co-summary__row">
          <span>{t('checkout.shipping')}</span>
          <span className={shippingCost === 0 ? 'co-summary__free' : ''}>
            {shippingCost === null ? '—' : formatPrice(shippingCost)}
          </span>
        </div>
        <div className="co-summary__divider" />
        <div className="co-summary__row co-summary__row--total">
          <span>{t('checkout.total')}</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
    </aside>
  );

  return (
    <main className="co-page">
      <div className="container">

        {/* Header */}
        <div className="co-page__header">
          <Link to="/cart" className="co-page__back">{t('checkout.back')}</Link>
          <h1 className="co-page__title">{t('checkout.title')}</h1>
        </div>

        <div className="co-page__layout">

          {/* ── LEFT: form ────────────────── */}
          <div className="co-form-area">

            {/* Customer info + delivery place */}
            {(
              <section className="co-section">
                <h2 className="co-section__title">{t('checkout.customerInfo')}</h2>
                <div className="co-grid-2">
                  <Field label={t('checkout.fullName')} error={errors.fullName}>
                    <input className={`co-input${errors.fullName ? ' co-input--error' : ''}`}
                      type="text" placeholder={t('checkout.fullName.ph')} value={form.fullName} onChange={set('fullName')} />
                  </Field>
                  <Field label={t('checkout.phone')} error={errors.phone}>
                    <input className={`co-input${errors.phone ? ' co-input--error' : ''}`}
                      type="tel" placeholder={t('checkout.phone.ph')} value={form.phone} onChange={set('phone')} />
                  </Field>
                </div>
                <Field label={t('checkout.email')} error={errors.email}>
                  <input className={`co-input${errors.email ? ' co-input--error' : ''}`}
                    type="email" placeholder={t('checkout.email.ph')} value={form.email} onChange={set('email')} />
                </Field>

                <h2 className="co-section__title">{t('checkout.deliveryPlace')}</h2>
                <Field label={t('checkout.deliverTo')}>
                  <select className="co-input co-input--select" value={form.deliverTo} onChange={set('deliverTo')}>
                    <option value="home">{t('checkout.deliverTo.home')}</option>
                    <option value="office">{t('checkout.deliverTo.office')}</option>
                  </select>
                </Field>
                <div className="co-grid-2">
                  <Field label={t('checkout.wilaya')} error={errors.wilaya}>
                    <select className={`co-input co-input--select${errors.wilaya ? ' co-input--error' : ''}`}
                    value={form.wilaya} onChange={set('wilaya')}>
                      <option value="">{t('checkout.wilaya.ph')}</option>
                      {WILAYAS.map(w => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t('checkout.commune')} error={errors.commune}>
                    <input className={`co-input${errors.commune ? ' co-input--error' : ''}`}
                      type="text" placeholder={t('checkout.commune.ph')} value={form.commune} onChange={set('commune')} />
                  </Field>
                </div>
                {form.wilaya && shippingCost === null && <p className="co-field__error" role="alert">{t('checkout.delivery.unavailable')}</p>}
                {form.wilaya && shippingCost !== null && <p className="co-delivery-price">{t('checkout.delivery.price', { price: formatPrice(shippingCost) })}</p>}
                <Field label={form.deliverTo === 'office' ? t('checkout.address.office') : t('checkout.address.home')} error={errors.address}>
                  <input className={`co-input${errors.address ? ' co-input--error' : ''}`}
                    type="text"
                    placeholder={form.deliverTo === 'office' ? t('checkout.address.office.ph') : t('checkout.address.home.ph')}
                    value={form.address} onChange={set('address')} />
                </Field>
                <Field label={t('checkout.notes')}>
                  <textarea className="co-input co-input--textarea"
                    placeholder={t('checkout.notes.ph')}
                    rows={3} value={form.notes} onChange={set('notes')} />
                </Field>
              </section>
            )}

            {/* Navigation */}
            {submitError && <p className="co-error" role="alert">{submitError}</p>}
            {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} onToken={setCaptcha} resetSignal={captchaReset} />}
            {/* Honeypot: invisible to people, bots tend to fill it in. */}
            <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company}
              onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
              style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
            <div className="co-nav">
              <Button size="lg" onClick={placeOrder} disabled={placing} className="co-nav__place">
                {placing ? t('checkout.placing') : t('checkout.place', { total: formatPrice(total) })}
              </Button>
            </div>
          </div>

          {/* ── RIGHT: summary ────────────── */}
          <OrderSummary />
        </div>
      </div>
    </main>
  );
}

export default Checkout;
