import { useRef, useState } from 'react';
import Turnstile from '../../components/Turnstile';
import * as orderService from '../../services/orderService';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import Button from '../../components/Button';
import './Checkout.css';
import { formatPrice, STANDARD_SHIPPING, EXPRESS_SHIPPING, FREE_SHIPPING_THRESHOLD } from '../../utils/currency';
import ProductImage from '../../components/ProductImage';

/* ── Algeria wilayas (48) ───────────────────── */
const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra',
  'Béchar','Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret',
  'Tizi Ouzou','Alger','Djelfa','Jijel','Sétif','Saïda','Skikda',
  'Sidi Bel Abbès','Annaba','Guelma','Constantine','Médéa','Mostaganem',
  'M\'Sila','Mascara','Ouargla','Oran','El Bayadh','Illizi','Bordj Bou Arréridj',
  'Boumerdès','El Tarf','Tindouf','Tissemsilt','El Oued','Khenchela',
  'Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma','Aïn Témouchent',
  'Ghardaïa','Relizane',
];

const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery', duration: '3–5 business days', price: STANDARD_SHIPPING, note: `Free on orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)}` },
  { id: 'express',  label: 'Express Delivery',  duration: '1–2 business days', price: EXPRESS_SHIPPING, note: 'Priority handling' },
  { id: 'pickup',   label: 'Click & Collect',   duration: 'Same day available', price: 0,    note: 'Collect from our Alger showroom' },
];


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

  const deliveryOption = DELIVERY_OPTIONS.find(d => d.id === form.delivery);
  // Standard delivery is free once the order reaches the free-shipping threshold
  const priceFor      = (opt) => (opt.id === 'standard' && subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : opt.price);
  const shippingCost   = deliveryOption ? priceFor(deliveryOption) : 0;
  const total          = subtotal + shippingCost;

  if (!items.length && !placed) {
    return (
      <main className="co-page">
        <div className="container co-page__empty">
          <h1>Your cart is empty</h1>
          <Button to="/shop" size="lg">Go shopping</Button>
        </div>
      </main>
    );
  }

  if (placed) {
    return (
      <main className="co-page">
        <div className="container co-success">
          <div className="co-success__icon" aria-hidden="true">✓</div>
          <h1 className="co-success__title">Order placed!</h1>
          <p className="co-success__sub">
            Thank you, {form.fullName || 'valued customer'}! Your order has been received and will be
            processed shortly. We will call you on <strong>{form.phone || 'your phone number'}</strong> to confirm it.
          </p>
          <div className="co-success__ref">
            Order reference: <strong>{orderReference}</strong>
          </div>
          <div className="co-success__actions">
            <Button to="/shop" size="lg">Continue shopping</Button>
            <Button to="/" size="lg" variant="secondary">Back to home</Button>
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
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    if (!form.wilaya) e.wilaya = 'Please select a wilaya';
    if (!form.commune.trim()) e.commune = 'Commune is required';
    if (!form.address.trim()) e.address = 'Address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Only the information form is needed: we call the customer to confirm the order.
  const placeOrder = async () => {
    if (!validate() || placing) return;
    if (turnstileSiteKey && !captcha) { setSubmitError('Please complete the verification below.'); return; }
    setPlacing(true);
    setSubmitError('');
    try {
      idempotencyKey.current ||= globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
      const result = await orderService.placeOrder({
        idempotencyKey: idempotencyKey.current,
        hp: form.company,
        turnstileToken: captcha || undefined,
        items: items.map(({ id, qty }) => ({ productId: id, qty })),
        customer: { name: form.fullName, email: form.email, phone: form.phone },
        address: { deliverTo: form.deliverTo, delivery: form.delivery, wilaya: form.wilaya, commune: form.commune, line1: form.address, notes: form.notes },
      });
      setOrderReference(result.id);
      clearCart();
      setPlaced(true);
    } catch (err) {
      setSubmitError(err.message);
      setCaptchaReset((n) => n + 1);
    } finally {
      setPlacing(false);
    }
  };

  /* ── Order summary sidebar ────────────────── */
  const OrderSummary = () => (
    <aside className="co-summary">
      <h2 className="co-summary__title">Order Summary</h2>
      <div className="co-summary__items">
        {items.map(item => (
          <div key={item.id} className="co-summary__item">
            <div className="co-summary__item-img-wrap">
              <ProductImage src={item.image} alt={item.name} category={item.category} className="co-summary__item-img" />
              <span className="co-summary__item-qty">{item.qty}</span>
            </div>
            <div className="co-summary__item-info">
              <span className="co-summary__item-name">{item.name}</span>
              <span className="co-summary__item-brand">{item.brand}</span>
            </div>
            <span className="co-summary__item-price">{formatPrice((item.price * item.qty))}</span>
          </div>
        ))}
      </div>
      <div className="co-summary__rows">
        <div className="co-summary__row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="co-summary__row">
          <span>Shipping</span>
          <span className={shippingCost === 0 ? 'co-summary__free' : ''}>
            {shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}
          </span>
        </div>
        <div className="co-summary__divider" />
        <div className="co-summary__row co-summary__row--total">
          <span>Total</span>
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
          <Link to="/cart" className="co-page__back">← Back to cart</Link>
          <h1 className="co-page__title">Checkout</h1>
        </div>

        <div className="co-page__layout">

          {/* ── LEFT: form ────────────────── */}
          <div className="co-form-area">

            {/* Customer info + delivery place */}
            {(
              <section className="co-section">
                <h2 className="co-section__title">Customer Information</h2>
                <div className="co-grid-2">
                  <Field label="Full Name *" error={errors.fullName}>
                    <input className={`co-input${errors.fullName ? ' co-input--error' : ''}`}
                      type="text" placeholder="Ahmed Benali" value={form.fullName} onChange={set('fullName')} />
                  </Field>
                  <Field label="Phone Number *" error={errors.phone}>
                    <input className={`co-input${errors.phone ? ' co-input--error' : ''}`}
                      type="tel" placeholder="05 12 34 56 78" value={form.phone} onChange={set('phone')} />
                  </Field>
                </div>
                <Field label="Email Address *" error={errors.email}>
                  <input className={`co-input${errors.email ? ' co-input--error' : ''}`}
                    type="email" placeholder="ahmed@example.com" value={form.email} onChange={set('email')} />
                </Field>

                <h2 className="co-section__title">Delivery Place</h2>
                <Field label="Deliver to *">
                  <select className="co-input co-input--select" value={form.deliverTo} onChange={set('deliverTo')}>
                    <option value="home">Home (à domicile)</option>
                    <option value="office">Office (bureau)</option>
                  </select>
                </Field>
                <div className="co-grid-2">
                  <Field label="Wilaya *" error={errors.wilaya}>
                    <select className={`co-input co-input--select${errors.wilaya ? ' co-input--error' : ''}`}
                      value={form.wilaya} onChange={set('wilaya')}>
                      <option value="">Select wilaya…</option>
                      {WILAYAS.map(w => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Commune *" error={errors.commune}>
                    <input className={`co-input${errors.commune ? ' co-input--error' : ''}`}
                      type="text" placeholder="Commune / Daïra" value={form.commune} onChange={set('commune')} />
                  </Field>
                </div>
                <Field label={form.deliverTo === 'office' ? 'Office Address *' : 'Street Address *'} error={errors.address}>
                  <input className={`co-input${errors.address ? ' co-input--error' : ''}`}
                    type="text"
                    placeholder={form.deliverTo === 'office' ? 'Office / company name, street, floor…' : 'Street, building, apartment…'}
                    value={form.address} onChange={set('address')} />
                </Field>
                <Field label="Additional Notes (optional)">
                  <textarea className="co-input co-input--textarea"
                    placeholder="Delivery instructions, landmark, etc."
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
                {placing ? 'Placing order…' : `Place Order · ${formatPrice(total)}`}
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
