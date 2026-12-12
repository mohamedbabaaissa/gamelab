import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, Modal, AsyncBoundary, ActionError } from './AdminUI';
import { IconPlus, IconEdit, IconTrash } from './icons';
import * as packService from '../services/packService';
import * as productService from '../services/productService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';
import { formatPrice } from '../utils/currency';

function AdminPacks() {
  const query = useAsync(async () => {
    const [packs, products] = await Promise.all([packService.listAll(), productService.list()]);
    return { packs, products };
  }, []);
  return (
    <AsyncBoundary query={query} label="Loading packs…">
      {query.data && <PacksBody packs={query.data.packs} products={query.data.products} reload={query.reload} />}
    </AsyncBoundary>
  );
}

const EMPTY = { name: '', description: '', productIds: [], price: '', active: true };

function PacksBody({ packs, products, reload }) {
  const { can } = useAuth();
  const canManage = can('packs.manage');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [dialog, setDialog] = useState(null); // { mode, pack }
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const regular = useMemo(
    () => form.productIds.reduce((sum, id) => sum + (products.find((p) => String(p.id) === String(id))?.price ?? 0), 0),
    [form.productIds, products],
  );
  const priceNum = Number(form.price) || 0;
  const visible = products.filter((p) => `${p.name} ${p.brand} ${p.categoryLabel ?? p.category}`.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => { setForm(EMPTY); setSearch(''); setError(''); setDialog({ mode: 'add' }); };
  const openEdit = (pack) => {
    setForm({ name: pack.name, description: pack.description, productIds: pack.productIds, price: String(pack.price), active: pack.active });
    setSearch(''); setError(''); setDialog({ mode: 'edit', pack });
  };
  const toggleProduct = (id) => setForm((f) => ({
    ...f,
    productIds: f.productIds.includes(String(id)) ? f.productIds.filter((x) => x !== String(id)) : [...f.productIds, String(id)],
  }));

  const save = async (e) => {
    e.preventDefault();
    if (priceNum >= regular && regular > 0) { setError('The pack price should be lower than the regular total, otherwise it is not a deal.'); return; }
    setBusy(true);
    try {
      if (dialog.mode === 'add') await packService.create(form);
      else await packService.update(dialog.pack.id, form);
      setDialog(null); setActionError(''); reload();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const toggleActive = async (pack) => {
    try {
      await packService.update(pack.id, { ...pack, active: !pack.active });
      setActionError(''); reload();
    } catch (err) { setActionError(err.message); }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try { await packService.remove(deleting.id); setActionError(''); reload(); }
    catch (err) { setActionError(err.message); }
    finally { setBusy(false); setDeleting(null); }
  };

  return (
    <>
      <PageHeader
        title="Packs"
        subtitle={`${packs.length} pack${packs.length === 1 ? '' : 's'} · bundles of products sold together at a special price`}
        actions={canManage && <button type="button" className="adm-btn adm-btn--primary" onClick={openAdd}><IconPlus /> Create Pack</button>}
      />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr><th>Pack</th><th>Products</th><th>Regular</th><th>Pack price</th><th>Status</th>{canManage && <th className="adm-th-actions">Actions</th>}</tr>
            </thead>
            <tbody>
              {packs.length === 0 && <tr><td colSpan={canManage ? 6 : 5} className="adm-empty">No packs yet. Create one, for example a keyboard + mouse deal.</td></tr>}
              {packs.map((p) => (
                <tr key={p.id}>
                  <td><span className="adm-strong">{p.name}</span>{p.savings > 0 && <span className="adm-muted adm-block">Save {formatPrice(p.savings)} ({p.savingsPercent}%)</span>}</td>
                  <td>{p.products.map((x) => x.name).join(' + ')}{!p.complete && <span className="adm-muted adm-block">A product was removed — hidden from the store</span>}</td>
                  <td><s className="adm-muted">{formatPrice(p.regularTotal)}</s></td>
                  <td className="adm-strong">{formatPrice(p.price)}</td>
                  <td><StatusBadge tone={p.active && p.complete ? 'success' : 'neutral'}>{p.active ? 'Live' : 'Hidden'}</StatusBadge></td>
                  {canManage && (
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-btn" onClick={() => toggleActive(p)}>{p.active ? 'Hide' : 'Show'}</button>
                        <button type="button" className="adm-iconbtn" aria-label={`Edit ${p.name}`} onClick={() => openEdit(p)}><IconEdit /></button>
                        <button type="button" className="adm-iconbtn adm-iconbtn--danger" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><IconTrash /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {dialog && (
        <Modal
          wide
          title={dialog.mode === 'add' ? 'Create Pack' : 'Edit Pack'}
          onClose={() => setDialog(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" form="pack-form" className="adm-btn adm-btn--primary" disabled={busy}>Save pack</button>
            </>
          }
        >
          <form id="pack-form" onSubmit={save} noValidate className="adm-form">
            {error && <p className="adm-alert adm-alert--error" role="alert">{error}</p>}
            <div className="adm-field">
              <label htmlFor="pk-name">Pack name</label>
              <input id="pk-name" value={form.name} autoFocus placeholder="e.g. Keyboard + Mouse Combo"
                onChange={(e) => { setForm({ ...form, name: e.target.value }); setError(''); }} />
            </div>
            <div className="adm-field">
              <label htmlFor="pk-desc">Short description (optional)</label>
              <input id="pk-desc" value={form.description} placeholder="Everything you need for your desk."
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="adm-field">
              <label htmlFor="pk-search">Products in this pack ({form.productIds.length} selected)</label>
              <input id="pk-search" type="search" value={search} placeholder="Search products…" onChange={(e) => setSearch(e.target.value)} />
              <div className="pk-picker" role="group" aria-label="Choose products">
                {visible.map((p) => (
                  <label key={p.id} className="adm-check adm-check--inline pk-picker__row">
                    <input type="checkbox" checked={form.productIds.includes(String(p.id))} onChange={() => { toggleProduct(p.id); setError(''); }} />
                    <span className="pk-picker__name">{p.name}<small>{p.categoryLabel ?? p.category}</small></span>
                    <span className="pk-picker__price">{formatPrice(p.price)}</span>
                  </label>
                ))}
                {visible.length === 0 && <p className="adm-muted">No product matches.</p>}
              </div>
            </div>

            <div className="adm-form__two">
              <div className="adm-field">
                <label htmlFor="pk-reg">Regular total (automatic)</label>
                <input id="pk-reg" value={formatPrice(regular)} readOnly />
              </div>
              <div className="adm-field">
                <label htmlFor="pk-price">Pack price (DZD)</label>
                <input id="pk-price" type="number" min="1" inputMode="numeric" value={form.price} placeholder="e.g. 18000"
                  onChange={(e) => { setForm({ ...form, price: e.target.value }); setError(''); }} />
              </div>
            </div>
            {regular > 0 && priceNum > 0 && priceNum < regular && (
              <p className="adm-muted">Customers save <strong>{formatPrice(regular - priceNum)}</strong> ({Math.round(((regular - priceNum) / regular) * 100)}% off).</p>
            )}
            <label className="adm-check adm-check--inline">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              <span>Show this pack in the store</span>
            </label>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal
          title="Delete pack?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }
        >
          <p>“{deleting.name}” will be removed from the store. The products themselves are not affected.</p>
        </Modal>
      )}
    </>
  );
}

export default AdminPacks;
