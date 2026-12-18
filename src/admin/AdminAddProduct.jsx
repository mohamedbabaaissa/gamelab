import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PageHeader, AsyncBoundary, ActionError } from './AdminUI';
import { IconUpload, IconClose } from './icons';
import * as productService from '../services/productService';
import * as categoryService from '../services/categoryService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';
import AdminForbidden from './AdminForbidden';
import { parseOptionList, colorValue } from '../utils/productOptions';

const blank = {
  name: '', brand: '', category: '', description: '', colors: '', lengths: '',
  price: '', oldPrice: '', stock: '', discount: '', featured: false,
};

function AdminAddProduct() {
  const query = useAsync(() => categoryService.list(), []);
  const editing = useLocation().state?.product || null;
  const { can } = useAuth();

  // The route allows create OR edit; this page needs the one that matches what the person is doing.
  if (!can(editing ? 'products.edit' : 'products.create')) {
    return <AdminForbidden message={editing ? 'You can view products but not edit them.' : 'You can view products but not create them.'} />;
  }
  return (
    <AsyncBoundary query={query} label="Loading…">
      {query.data && <ProductForm categories={query.data} editing={editing} />}
    </AsyncBoundary>
  );
}

function ProductForm({ categories, editing }) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  const [form, setForm] = useState(() => editing ? {
    name: editing.name, brand: editing.brand || '', category: editing.category,
    colors: (editing.colors || []).join(', '), lengths: (editing.lengths || []).join(', '),
    description: editing.description || '', price: String(editing.price),
    oldPrice: editing.oldPrice ? String(editing.oldPrice) : '',
    stock: String(editing.stock), discount: editing.discount ? String(editing.discount) : '',
    featured: Boolean(editing.featured),
  } : blank);
  const [images, setImages] = useState(() => editing?.images?.length ? editing.images : editing?.image ? [editing.image] : []);
  const [errors, setErrors] = useState({});
  const [pickedColor, setPickedColor] = useState('#111111');
  const [saved, setSaved] = useState(false);
  const fileRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [key]: value };
      // Convenience: derive the discount % when both prices are given.
      if ((key === 'price' || key === 'oldPrice') && Number(next.oldPrice) > Number(next.price) && Number(next.price) > 0) {
        next.discount = String(Math.round((1 - Number(next.price) / Number(next.oldPrice)) * 100));
      }
      return next;
    });
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const addImages = (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    setImages((list) => [...list, ...files.map((f) => URL.createObjectURL(f))]);
    e.target.value = '';
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = 'Product name is required.';
    if (!form.category) er.category = 'Choose a category.';
    if (!form.description.trim()) er.description = 'Add a short description.';
    if (form.price === '' || Number(form.price) <= 0) er.price = 'Enter a price above 0.';
    if (form.oldPrice !== '' && Number(form.oldPrice) < Number(form.price)) er.oldPrice = 'Old price should be higher than the price.';
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) er.stock = 'Enter a whole number, 0 or more.';
    if (form.discount !== '' && (Number(form.discount) < 0 || Number(form.discount) > 90)) er.discount = 'Discount must be between 0 and 90.';
    return er;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    const cat = categories.find((c) => c.slug === form.category);
    const product = {
      ...(editing || {}),
      name: form.name.trim(),
      brand: form.brand.trim(),
      colors: parseOptionList(form.colors),
      lengths: parseOptionList(form.lengths),
      category: form.category,
      categoryLabel: cat?.name || form.category,
      description: form.description.trim(),
      price: Number(form.price),
      oldPrice: form.oldPrice !== '' ? Number(form.oldPrice) : null,
      discount: form.discount !== '' ? Number(form.discount) : 0,
      stock: Number(form.stock),
      featured: form.featured,
      image: images[0] || '',
      images,
      rating: editing?.rating ?? 0,
      reviews: editing?.reviews ?? 0,
      isNew: editing ? editing.isNew : true,
      tags: editing?.tags || [],
    };

    setSaving(true);
    setActionError('');
    try {
      const urls = [];
      for (const src of images) {
        if (!src.startsWith('blob:')) { urls.push(src); continue; }
        let blob;
        try { blob = await (await fetch(src)).blob(); } catch { throw new Error('One of the images is no longer available in this browser. Remove it and add it again.'); }
        urls.push(await productService.uploadImage(blob));
      }
      product.image = urls[0] || '';
      product.images = urls;
      if (editing) await productService.update(editing.id, product);
      else await productService.create(product);
      setSaved(true);
      timer.current = setTimeout(() => navigate('/scott/products'), 900);
    } catch (err) {
      setActionError(err.message);
      setSaving(false);
    }
  };

  const cls = (k) => `adm-field ${errors[k] ? 'adm-field--error' : ''}`;

  return (
    <>
      <PageHeader
        title={editing ? 'Edit Product' : 'Add Product'}
                subtitle="Demo data — changes are kept until you refresh the page."
        actions={<Link to="/scott/products" className="adm-btn">Back to products</Link>}
      />

      {saved && <p className="adm-alert adm-alert--success" role="status">Product saved. Redirecting to the list…</p>}
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <form onSubmit={handleSubmit} noValidate className="adm-grid adm-grid--form">
        <section className="adm-card">
          <h2 className="adm-card__title">General</h2>
          <div className="adm-form">
            <div className={cls('name')}>
              <label htmlFor="p-name">Product name</label>
              <input id="p-name" type="text" value={form.name} onChange={set('name')} placeholder="e.g. G502 HERO High Performance" />
              {errors.name && <p className="adm-field__err">{errors.name}</p>}
            </div>
            <div className="adm-form__two">
              <div className={cls('brand')}>
                <label htmlFor="p-brand">Brand (optional)</label>
                <input id="p-brand" type="text" value={form.brand} onChange={set('brand')} placeholder="e.g. Logitech" />
                {errors.brand && <p className="adm-field__err">{errors.brand}</p>}
              </div>
              <div className={cls('category')}>
                <label htmlFor="p-cat">Category</label>
                <select id="p-cat" value={form.category} onChange={set('category')}>
                  <option value="">Select a category</option>
                  {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
                {errors.category && <p className="adm-field__err">{errors.category}</p>}
              </div>
            </div>
            <div className={cls('description')}>
              <label htmlFor="p-desc">Description</label>
              <textarea id="p-desc" rows={5} value={form.description} onChange={set('description')} placeholder="Describe the product…" />
              {errors.description && <p className="adm-field__err">{errors.description}</p>}
            </div>
          </div>

          <h2 className="adm-card__title adm-card__title--spaced">Pricing &amp; stock</h2>
          <h2 className="adm-card__title adm-card__title--spaced">Customer options</h2>
          <div className="adm-form">
            <p className="adm-muted">Add each available choice separated by a comma or on its own line. Spaces also work for simple one-word colors like “black pink red”.</p>
            <label htmlFor="p-colors">Colors (optional)</label>
            <textarea id="p-colors" rows={2} value={form.colors} onChange={set('colors')} placeholder={'Black, White, Pink\nBlue'} />
            <div className="adm-color-pick">
              <label htmlFor="p-color-picker">Add a color</label>
              <input id="p-color-picker" type="color" value={pickedColor} onChange={(e) => setPickedColor(e.target.value)} />
              <button type="button" className="adm-btn" onClick={() => setForm((current) => ({ ...current, colors: [...new Set([...parseOptionList(current.colors), pickedColor])].join(', ') }))}>Add this color</button>
            </div>
            <div className="adm-color-preview" aria-label="Added colors">{parseOptionList(form.colors).map((color) => <span key={color} title={color} style={{ backgroundColor: colorValue(color) }} />)}</div>
            <label htmlFor="p-lengths">Lengths / sizes (optional)</label>
            <textarea id="p-lengths" rows={2} value={form.lengths} onChange={set('lengths')} placeholder={'1m, 2m, 3m\n5m'} />
          </div>
          <div className="adm-form">
            <div className="adm-form__two">
              <div className={cls('price')}>
                <label htmlFor="p-price">Price (DZD)</label>
                <input id="p-price" type="number" min="0" step="1" value={form.price} onChange={set('price')} />
                {errors.price && <p className="adm-field__err">{errors.price}</p>}
              </div>
              <div className={cls('oldPrice')}>
                <label htmlFor="p-old">Old price (DZD)</label>
                <input id="p-old" type="number" min="0" step="1" value={form.oldPrice} onChange={set('oldPrice')} />
                {errors.oldPrice && <p className="adm-field__err">{errors.oldPrice}</p>}
              </div>
            </div>
            <div className="adm-form__two">
              <div className={cls('stock')}>
                <label htmlFor="p-stock">Stock</label>
                <input id="p-stock" type="number" min="0" step="1" value={form.stock} onChange={set('stock')} />
                {errors.stock && <p className="adm-field__err">{errors.stock}</p>}
              </div>
              <div className={cls('discount')}>
                <label htmlFor="p-disc">Discount (%)</label>
                <input id="p-disc" type="number" min="0" max="90" value={form.discount} onChange={set('discount')} />
                {errors.discount && <p className="adm-field__err">{errors.discount}</p>}
              </div>
            </div>
          </div>
        </section>

        <div className="adm-stack">
          <section className="adm-card">
            <h2 className="adm-card__title">Images</h2>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={addImages} />
            <button type="button" className="adm-drop" onClick={() => fileRef.current?.click()}>
              <IconUpload />
              <strong>Click to add images</strong>
              <span>PNG, JPG or WebP, up to 10 MB each — uploaded when you save</span>
            </button>
            {images.length > 0 && (
              <ul className="adm-previews">
                {images.map((src, i) => (
                  <li key={`${src}-${i}`} className="adm-previews__item">
                    <img src={src} alt={`Product preview ${i + 1}`} />
                    <button type="button" aria-label={`Remove image ${i + 1}`}
                      onClick={() => setImages((l) => l.filter((_, idx) => idx !== i))}><IconClose width={14} height={14} /></button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="adm-card">
            <h2 className="adm-card__title">Visibility</h2>
            <label className="adm-check">
              <input type="checkbox" checked={form.featured} onChange={set('featured')} />
              <span>Featured product<small>Show on the storefront's featured sections.</small></span>
            </label>
          </section>

          <div className="adm-formactions">
            <Link to="/scott/products" className="adm-btn">Cancel</Link>
            <button type="submit" className="adm-btn adm-btn--primary" disabled={saved || saving}>Save Product</button>
          </div>
        </div>
      </form>
    </>
  );
}

export default AdminAddProduct;
