import { useState } from 'react';
import { PageHeader, StatusBadge, Modal, AsyncBoundary, ActionError } from './AdminUI';
import { IconPlus, IconEdit, IconTrash } from './icons';
import * as categoryService from '../services/categoryService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function AdminCategories() {
  const query = useAsync(() => categoryService.listAll(), []);
  return (
    <AsyncBoundary query={query} label="Loading categories…">
      {query.data && <CategoriesBody categories={query.data} reload={query.reload} />}
    </AsyncBoundary>
  );
}

function CategoriesBody({ categories, reload }) {
  const { can } = useAuth();
  const canManage = can('categories.manage');
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const [dialog, setDialog] = useState(null); // { mode: 'add' | 'edit', cat }
  const [name, setName] = useState('');
  const [status, setStatus] = useState('Active');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const countFor = (slug) => categories.find((c) => c.slug === slug)?.productCount ?? 0;

  const openAdd = () => { setName(''); setStatus('Active'); setError(''); setDialog({ mode: 'add' }); };
  const openEdit = (cat) => { setName(cat.name); setStatus(cat.status); setError(''); setDialog({ mode: 'edit', cat }); };

  const save = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) { setError('Enter a category name.'); return; }
    const slug = slugify(trimmed);
    if (categories.some((c) => c.slug === slug && c.id !== dialog.cat?.id)) {
      setError('A category with this name already exists.');
      return;
    }
    setBusy(true);
    try {
      if (dialog.mode === 'add') await categoryService.create({ name: trimmed, slug, status });
      else await categoryService.update(dialog.cat.id, { name: trimmed, status });
      setDialog(null);
      setActionError('');
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await categoryService.remove(deleting.id);
      setActionError('');
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle={`${categories.length} categories`}
        actions={canManage && <button type="button" className="adm-btn adm-btn--primary" onClick={openAdd}><IconPlus /> Add Category</button>}
      />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr><th>Category</th><th>Products</th><th>Status</th>{canManage && <th className="adm-th-actions">Actions</th>}</tr>
            </thead>
            <tbody>
              {categories.length === 0 && <tr><td colSpan={canManage ? 4 : 3} className="adm-empty">No categories yet.</td></tr>}
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="adm-cell-product">
                      {c.image
                        ? <img src={c.image} alt="" className="adm-thumb" loading="lazy" />
                        : <span className="adm-thumb adm-thumb--ph" aria-hidden="true">{c.name[0]}</span>}
                      <div>
                        <span className="adm-strong">{c.name}</span>
                        <span className="adm-muted adm-block">/{c.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>{countFor(c.slug)}</td>
                  <td><StatusBadge tone={c.status === 'Active' ? 'success' : 'neutral'}>{c.status}</StatusBadge></td>
                  {canManage && (
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-iconbtn" aria-label={`Edit ${c.name}`} onClick={() => openEdit(c)}><IconEdit /></button>
                        <button type="button" className="adm-iconbtn adm-iconbtn--danger" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}><IconTrash /></button>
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
          title={dialog.mode === 'add' ? 'Add Category' : 'Edit Category'}
          onClose={() => setDialog(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" form="category-form" className="adm-btn adm-btn--primary" disabled={busy}>Save</button>
            </>
          }
        >
          <form id="category-form" onSubmit={save} noValidate className="adm-form">
            <div className={`adm-field ${error ? 'adm-field--error' : ''}`}>
              <label htmlFor="cat-name">Category name</label>
              <input id="cat-name" type="text" value={name} autoFocus
                onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="e.g. Streaming Gear" />
              {error && <p className="adm-field__err">{error}</p>}
            </div>
            <div className="adm-field">
              <label htmlFor="cat-status">Status</label>
              <select id="cat-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>Active</option>
                <option>Hidden</option>
              </select>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal
          title="Delete category?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }
        >
          <p>“{deleting.name}” will be removed{countFor(deleting.slug) ? `, but its ${countFor(deleting.slug)} product(s) stay in the catalogue` : ''}.</p>
        </Modal>
      )}
    </>
  );
}

export default AdminCategories;
