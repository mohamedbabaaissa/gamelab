import { useEffect, useRef, useState } from 'react';
import { PageHeader, AsyncBoundary, ActionError } from './AdminUI';
import * as settingsService from '../services/settingsService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';
import * as productService from '../services/productService';
import ProductImage from '../components/ProductImage';
import { DEFAULT_ACCENT, isHex, contrast, applyAccent } from '../theme/color';

const toLocalDateTime = (value) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function Toggle({ id, label, hint, checked, onChange }) {
  return (
    <label className="adm-toggle" htmlFor={id}>
      <span className="adm-toggle__text">{label}{hint && <small>{hint}</small>}</span>
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={onChange} />
      <span className="adm-toggle__track" aria-hidden="true"><span /></span>
    </label>
  );
}

function AdminSettings() {
  const query = useAsync(async () => {
    const [settings, products] = await Promise.all([settingsService.get(), productService.list()]);
    return { settings, products };
  }, []);
  return (
    <AsyncBoundary query={query} label="Loading settings…">
      {query.data && <SettingsBody initial={query.data.settings} products={query.data.products} />}
    </AsyncBoundary>
  );
}

function SettingsBody({ initial, products }) {
  const { user, can, updateProfile } = useAuth();
  const canManage = can('settings.manage');
  const [store, setStore] = useState(initial.store);
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [notify, setNotify] = useState({ orders: false, lowStock: false, reviews: false, news: false, ...(initial.notify ?? {}) });
  const [social, setSocial] = useState({ instagram: '', youtube: '', x: '', discord: '', tiktok: '', facebook: '', ...(initial.social ?? {}) });
  const [storefront, setStorefront] = useState({ ...initial.storefront, accentColor: isHex(initial.storefront?.accentColor) ? initial.storefront.accentColor : DEFAULT_ACCENT, dealProductIds: (initial.storefront?.dealProductIds ?? []).map(String) });
  const [dealDiscounts, setDealDiscounts] = useState(() => Object.fromEntries(products.map((product) => [String(product.id), String(product.discount || 15)])));
  const [dealEndsAt, setDealEndsAt] = useState(() => Object.fromEntries(Object.entries(initial.storefront.dealOverrides ?? {}).map(([id, deal]) => [id, deal.dealEndsAt ? toLocalDateTime(deal.dealEndsAt) : ''])));
  const [toast, setToast] = useState('');
  const [actionError, setActionError] = useState('');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flash = (text) => {
    setToast(text);
    setActionError('');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 3000);
  };

  const saveSection = (section, label, values) => async (e) => {
    e.preventDefault();
    try {
      const saved = await settingsService.updateSection(section, values);
      if (section === 'storefront' && saved?.storefront) {
        setStorefront((current) => ({ ...current, logo: saved.storefront.logo || '', heroImage: saved.storefront.heroImage || '' }));
      }
      if (section === 'storefront' && isHex(values.accentColor)) applyAccent(values.accentColor);
      flash(`${label} saved.`);
    } catch (err) {
      setToast('');
      setActionError(err.message);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name: profile.name, email: profile.email, phone: user.phone });
      flash('Admin profile saved.');
    } catch (err) {
      setToast('');
      setActionError(err.message);
    }
  };

  const bind = (setter) => (key) => (e) => setter((s) => ({ ...s, [key]: e.target.value }));
  const bindStore = bind(setStore);
  const bindProfile = bind(setProfile);
  const bindSocial = bind(setSocial);
  const bindStorefront = bind(setStorefront);
  const bindNotify = (key) => (e) => setNotify((n) => ({ ...n, [key]: e.target.checked }));

  const readImage = (key) => (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setActionError('Choose an image file.'); return; }
    if (file.size > 10 * 1024 * 1024) { setActionError('Choose an image that is 10 MB or smaller.'); return; }
    setActionError('');
    const reader = new FileReader();
    reader.onload = () => setStorefront((value) => ({ ...value, [key]: String(reader.result) }));
    reader.onerror = () => setActionError('The image could not be opened. Please try another file.');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const toggleDeal = (id) => {
    const productId = String(id);
    const ids = storefront.dealProductIds.map(String);
    if (ids.includes(productId)) {
      setStorefront((value) => ({ ...value, dealProductIds: value.dealProductIds.filter((item) => String(item) !== productId) }));
      setDealEndsAt((value) => { const next = { ...value }; delete next[productId]; return next; });
      return;
    }
    if (ids.length >= 3) return;
    setStorefront((value) => ({ ...value, dealProductIds: [...value.dealProductIds, productId] }));
    setDealEndsAt((value) => ({ ...value, [productId]: toLocalDateTime(Date.now() + 24 * 60 * 60 * 1000) }));
  };

  const setDealDiscount = (id, value) => setDealDiscounts((current) => ({ ...current, [String(id)]: value }));

  const saveDeals = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      const selectedProducts = products.filter((product) => storefront.dealProductIds.map(String).includes(String(product.id)));
      for (const product of selectedProducts) {
        const discount = Number(dealDiscounts[String(product.id)]);
        if (!Number.isFinite(discount) || discount < 1 || discount > 90) throw new Error(`Set a discount from 1% to 90% for ${product.name}.`);
        const end = new Date(dealEndsAt[String(product.id)]).getTime();
        if (!Number.isFinite(end) || end <= Date.now()) throw new Error(`Choose a future end time for ${product.name}.`);
      }
      const selectedIds = selectedProducts.map((product) => String(product.id));
      const dealOverrides = { ...(storefront.dealOverrides ?? {}) };
      Object.keys(dealOverrides).forEach((id) => { if (!selectedIds.includes(id)) delete dealOverrides[id]; });
      selectedProducts.forEach((product) => {
        const id = String(product.id);
        const discount = Number(dealDiscounts[id]);
        const originalPrice = product.oldPrice && product.oldPrice > product.price ? product.oldPrice : product.price;
        dealOverrides[id] = { oldPrice: originalPrice, price: Math.round(originalPrice * (1 - discount / 100)), discount, dealEndsAt: new Date(dealEndsAt[id]).toISOString() };
      });
      const nextStorefront = { ...storefront, dealProductIds: selectedIds, dealOverrides };
      const saved = await settingsService.updateSection('storefront', nextStorefront);
      setStorefront({ ...nextStorefront, logo: saved?.storefront?.logo || nextStorefront.logo, heroImage: saved?.storefront?.heroImage || nextStorefront.heroImage });
      flash('Homepage deals saved. Sale prices and discounts are now active.');
    } catch (err) {
      setToast('');
      setActionError(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Settings" subtitle={canManage ? 'Manage your store and admin preferences.' : 'You can view the settings but not change them.'} />
      <ActionError message={actionError} onClose={() => setActionError('')} />
      {toast && <p className="adm-alert adm-alert--success" role="status">{toast}</p>}

      <div className="adm-stack">
        <form className="adm-card" onSubmit={saveSection('storefront', 'Storefront design', storefront)}>
          <fieldset className="adm-reset-fieldset" disabled={!canManage}>
            <h2 className="adm-card__title">Storefront design</h2>
            <p className="adm-muted">Preview your logo and homepage background here before saving.</p>
            <div className="adm-branding-grid">
              <div className="adm-branding-panel">
                <div className="adm-branding-panel__heading"><div><h3>Store logo</h3><p>Shown in the header and footer.</p></div></div>
                <div className="adm-branding-preview adm-branding-preview--logo">{storefront.logo ? <img src={storefront.logo} alt="Store logo preview" /> : <span>{store.name || 'GameLab'}</span>}</div>
                <label className="adm-field"><span className="adm-field__label">Upload logo</span><input id="sf-logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={readImage('logo')} /></label>
                <small className="adm-muted">PNG, JPG or WebP · maximum 10 MB.</small>
                {storefront.logo && <button type="button" className="adm-btn adm-btn--ghost adm-branding-remove" onClick={() => setStorefront((value) => ({ ...value, logo: '' }))}>Remove logo</button>}
              </div>
              <div className="adm-branding-panel">
                <div className="adm-branding-panel__heading"><div><h3>Homepage background</h3><p>Used behind the main welcome message.</p></div></div>
                <div className="adm-branding-preview adm-branding-preview--hero" style={{ backgroundImage: storefront.heroImage ? `linear-gradient(rgba(250,249,255,.72), rgba(250,249,255,.72)), url("${storefront.heroImage}")` : undefined }}><span>{store.name || 'GameLab'} · Welcome</span></div>
                <label className="adm-field"><span className="adm-field__label">Upload background image</span><input id="sf-background" type="file" accept="image/png,image/jpeg,image/webp" onChange={readImage('heroImage')} /></label>
                <small className="adm-muted">PNG, JPG or WebP · maximum 10 MB.</small>
                {storefront.heroImage && <button type="button" className="adm-btn adm-btn--ghost adm-branding-remove" onClick={() => setStorefront((value) => ({ ...value, heroImage: '' }))}>Remove background image</button>}
              </div>
            </div>
            <div className="adm-branding-panel adm-accent">
              <div className="adm-branding-panel__heading"><div><h3>Theme color</h3><p>The main color of the store: buttons, links, highlights and badges. Visitors see it everywhere on the shop.</p></div></div>
              <div className="adm-accent__row">
                <input id="sf-accent" type="color" aria-label="Theme color" value={storefront.accentColor} onChange={(e) => setStorefront((value) => ({ ...value, accentColor: e.target.value }))} />
                <code>{storefront.accentColor.toUpperCase()}</code>
                <span className="adm-accent__sample" style={{ background: storefront.accentColor, color: contrast(storefront.accentColor, '#ffffff') >= contrast(storefront.accentColor, '#0b0b0f') ? '#fff' : '#0b0b0f' }}>Button preview</span>
                <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setStorefront((value) => ({ ...value, accentColor: DEFAULT_ACCENT }))}>Reset to purple</button>
              </div>
              {contrast(storefront.accentColor, '#ffffff') < 2.2 && <small className="adm-muted">This color is very light: links and text in this color can be hard to read on a white page. A darker shade is safer.</small>}
            </div>
            <div className="adm-formactions"><button type="submit" className="adm-btn adm-btn--primary">Save storefront design</button></div>
          </fieldset>
        </form>

        <form className="adm-card" onSubmit={saveDeals}>
          <fieldset className="adm-reset-fieldset" disabled={!canManage}>
            <h2 className="adm-card__title">Homepage deals</h2>
            <p className="adm-muted">Choose up to three products yourself. Set a discount and end time for each one; unchecked products have no active deal.</p>
            <div className="adm-form">
              <div className="adm-form__two">
                <div className="adm-field"><label htmlFor="sf-deal-eyebrow">Small heading</label><input id="sf-deal-eyebrow" value={storefront.dealEyebrow} onChange={bindStorefront('dealEyebrow')} /></div>
                <div className="adm-field"><label htmlFor="sf-deal-title">Deals title</label><input id="sf-deal-title" value={storefront.dealTitle} onChange={bindStorefront('dealTitle')} /></div>
              </div>
              <div className="adm-field"><span className="adm-field__label">Choose products and set a deal</span>
                <div className="adm-deal-picker">{products.map((product) => {
                  const selected = storefront.dealProductIds.map(String).includes(String(product.id));
                  const discount = Number(dealDiscounts[String(product.id)] || 0);
                  const originalPrice = product.oldPrice && product.oldPrice > product.price ? product.oldPrice : product.price;
                  const salePrice = discount > 0 && discount <= 90 ? Math.round(originalPrice * (1 - discount / 100)) : null;
                  return <div className="adm-deal-option" key={product.id}>
                    <div className="adm-deal-option__top"><label className="adm-check"><input type="checkbox" checked={selected} disabled={!selected && storefront.dealProductIds.length >= 3} onChange={() => toggleDeal(product.id)} /><span>{product.name}<small>{product.brand} · Regular price {originalPrice.toLocaleString()} DZD</small></span></label><ProductImage src={product.image} alt={`${product.name} preview`} category={product.category} className="adm-deal-option__image" /></div>
                    {selected && <div className="adm-deal-option__fields">
                      <div className="adm-field"><label htmlFor={`deal-discount-${product.id}`}>Discount (%)</label><input id={`deal-discount-${product.id}`} type="number" min="1" max="90" value={dealDiscounts[String(product.id)]} onChange={(event) => setDealDiscount(product.id, event.target.value)} /></div>
                      <div className="adm-field"><label htmlFor={`deal-end-${product.id}`}>Deal ends</label><input id={`deal-end-${product.id}`} type="datetime-local" value={dealEndsAt[String(product.id)] ?? ''} onChange={(event) => setDealEndsAt((value) => ({ ...value, [String(product.id)]: event.target.value }))} /></div>
                      <small>{salePrice ? `Sale price: ${salePrice.toLocaleString()} DZD (from ${originalPrice.toLocaleString()} DZD). A countdown appears on this product until the end time.` : 'Enter a discount from 1% to 90% and choose an end time.'}</small>
                    </div>}
                  </div>;
                })}</div>
              </div>
            </div>
          <div className="adm-formactions"><button type="submit" className="adm-btn adm-btn--primary">Save selected deals</button></div>
          </fieldset>
        </form>

        <form className="adm-card" onSubmit={saveSection('store', 'Store information', store)}>
          <fieldset className="adm-reset-fieldset" disabled={!canManage}>
          <h2 className="adm-card__title">Store Information</h2>
          <div className="adm-form">
            <div className="adm-form__two">
              <div className="adm-field"><label htmlFor="s-name">Store name</label>
                <input id="s-name" value={store.name} onChange={bindStore('name')} /></div>
              <div className="adm-field"><label htmlFor="s-cur">Currency</label>
                <select id="s-cur" value={store.currency} onChange={bindStore('currency')}>
                  <option>DZD</option><option>EUR</option><option>USD</option>
                </select></div>
            </div>
            <div className="adm-form__two">
              <div className="adm-field"><label htmlFor="s-mail">Contact email</label>
                <input id="s-mail" type="email" value={store.email} onChange={bindStore('email')} /></div>
              <div className="adm-field"><label htmlFor="s-phone">Phone</label>
                <input id="s-phone" value={store.phone} onChange={bindStore('phone')} /></div>
            </div>
            <div className="adm-field"><label htmlFor="s-addr">Address</label>
              <input id="s-addr" value={store.address} onChange={bindStore('address')} /></div>
          </div>
          <div className="adm-formactions"><button type="submit" className="adm-btn adm-btn--primary">Save changes</button></div>
        </fieldset>
        </form>

        <form className="adm-card" onSubmit={saveSection('social', 'Social links', social)}>
          <fieldset className="adm-reset-fieldset" disabled={!canManage}>
          <h2 className="adm-card__title">Social Links</h2>
          <p className="adm-muted">An icon appears in the store footer only when you paste its link here. Leave a field empty and that icon stays hidden.</p>
          <div className="adm-form">
            <div className="adm-form__two">
              <div className="adm-field"><label htmlFor="so-ig">Instagram</label>
                <input id="so-ig" type="text" inputMode="url" autoComplete="off" placeholder="https://instagram.com/yourstore" value={social.instagram} onChange={bindSocial('instagram')} /></div>
              <div className="adm-field"><label htmlFor="so-yt">YouTube</label>
                <input id="so-yt" type="text" inputMode="url" autoComplete="off" placeholder="https://youtube.com/@yourstore" value={social.youtube} onChange={bindSocial('youtube')} /></div>
            </div>
            <div className="adm-form__two">
              <div className="adm-field"><label htmlFor="so-x">X (Twitter)</label>
                <input id="so-x" type="text" inputMode="url" autoComplete="off" placeholder="https://x.com/yourstore" value={social.x} onChange={bindSocial('x')} /></div>
              <div className="adm-field"><label htmlFor="so-dc">Discord</label>
                <input id="so-dc" type="text" inputMode="url" autoComplete="off" placeholder="https://discord.gg/invite" value={social.discord} onChange={bindSocial('discord')} /></div>
            </div>
            <div className="adm-form__two">
              <div className="adm-field"><label htmlFor="so-tt">TikTok</label>
                <input id="so-tt" type="text" inputMode="url" autoComplete="off" placeholder="https://tiktok.com/@yourstore" value={social.tiktok} onChange={bindSocial('tiktok')} /></div>
              <div className="adm-field"><label htmlFor="so-fb">Facebook</label>
                <input id="so-fb" type="text" inputMode="url" autoComplete="off" placeholder="https://facebook.com/yourstore" value={social.facebook} onChange={bindSocial('facebook')} /></div>
            </div>
          </div>
          <div className="adm-formactions"><button type="submit" className="adm-btn adm-btn--primary">Save social links</button></div>
          </fieldset>
        </form>

        <form className="adm-card" onSubmit={saveProfile}>
          <h2 className="adm-card__title">Admin Profile</h2>
          <div className="adm-profilecard">
            <span className="adm-avatar adm-avatar--lg" aria-hidden="true">{(profile.name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}</span>
            <div className="adm-form adm-form--grow">
              <div className="adm-form__two">
                <div className="adm-field"><label htmlFor="a-name">Full name</label>
                  <input id="a-name" value={profile.name} onChange={bindProfile('name')} /></div>
                <div className="adm-field"><label htmlFor="a-role">Role</label>
                  <input id="a-role" value={user.role === 'admin' ? 'Administrator' : 'Employee'} readOnly /></div>
              </div>
              <div className="adm-field"><label htmlFor="a-mail">Email</label>
                <input id="a-mail" type="email" value={profile.email} onChange={bindProfile('email')} /></div>
            </div>
          </div>
          <div className="adm-formactions"><button type="submit" className="adm-btn adm-btn--primary">Save profile</button></div>
        </form>

        <form className="adm-card" onSubmit={saveSection('notify', 'Notification preferences', notify)}>
          <fieldset className="adm-reset-fieldset" disabled={!canManage}>
          <h2 className="adm-card__title">Notifications</h2>
          <div className="adm-togglelist">
            <Toggle id="n-orders" label="New orders" hint="Get notified when a customer places an order." checked={notify.orders} onChange={bindNotify('orders')} />
            <Toggle id="n-stock" label="Low stock alerts" hint="Warn me when a product runs low." checked={notify.lowStock} onChange={bindNotify('lowStock')} />
            <Toggle id="n-rev" label="New reviews" hint="Tell me when a review needs approval." checked={notify.reviews} onChange={bindNotify('reviews')} />
            <Toggle id="n-news" label="Product updates" hint="Occasional news about the admin dashboard." checked={notify.news} onChange={bindNotify('news')} />
          </div>
          <div className="adm-formactions"><button type="submit" className="adm-btn adm-btn--primary">Save preferences</button></div>
        </fieldset>
        </form>

      </div>
    </>
  );
}

export default AdminSettings;
