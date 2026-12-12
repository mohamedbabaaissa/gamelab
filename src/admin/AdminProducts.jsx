import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader, StatusBadge, Modal, AsyncBoundary, ActionError } from './AdminUI';
import { IconPlus, IconEye, IconEdit, IconTrash, IconSearch } from './icons';
import { getStockStatus, formatMoney } from './adminData';
import * as productService from '../services/productService';
import * as categoryService from '../services/categoryService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';

function AdminProducts() {
  const query = useAsync(async () => {
    const [products, categories] = await Promise.all([productService.list(), categoryService.list()]);
    return { products, categories };
  }, []);
  return (
    <AsyncBoundary query={query} label="Loading products…">
      {query.data && <ProductsBody data={query.data} setData={query.setData} />}
    </AsyncBoundary>
  );
}

function ProductsBody({ data, setData }) {
  const { products, categories } = data;
  const { can } = useAuth();
  const navigate = useNavigate();
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) =>
      (category === 'all' || p.category === category) &&
      (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)));
  }, [products, query, category]);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await productService.remove(deleting.id);
      setData((d) => ({ ...d, products: d.products.filter((p) => p.id !== deleting.id) }));
      setActionError('');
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
        title="Products"
        subtitle={`${products.length} products in the catalogue`}
        actions={can('products.create') && <Link to="/admin/products/add" className="adm-btn adm-btn--primary"><IconPlus /> Add Product</Link>}
      />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-toolbar">
          <label className="adm-search">
            <IconSearch />
            <input type="search" placeholder="Search products or brands…" value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
          </label>
          <select className="adm-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>

        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="adm-th-actions">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="adm-empty">No products match your search.</td></tr>
              )}
              {filtered.map((p) => {
                const st = getStockStatus(p.stock);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="adm-cell-product">
                        <img src={p.image} alt="" className="adm-thumb" loading="lazy" />
                        <div>
                          <span className="adm-strong">{p.name}</span>
                          <span className="adm-muted adm-block">{p.brand}</span>
                        </div>
                      </div>
                    </td>
                    <td>{p.categoryLabel || p.category}</td>
                    <td>
                      <span className="adm-strong">{formatMoney(p.price)}</span>
                      {p.oldPrice ? <span className="adm-muted adm-strike adm-block">{formatMoney(p.oldPrice)}</span> : null}
                    </td>
                    <td>{p.stock}</td>
                    <td><StatusBadge tone={st.tone}>{st.label}</StatusBadge></td>
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-iconbtn" aria-label={`View ${p.name}`} onClick={() => setViewing(p)}><IconEye /></button>
                        {can('products.edit') && (
                          <button type="button" className="adm-iconbtn" aria-label={`Edit ${p.name}`}
                            onClick={() => navigate('/admin/products/add', { state: { product: p } })}><IconEdit /></button>
                        )}
                        {can('products.delete') && (
                          <button type="button" className="adm-iconbtn adm-iconbtn--danger" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><IconTrash /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {viewing && (
        <Modal
          title="Product details"
          onClose={() => setViewing(null)}
          footer={<button type="button" className="adm-btn" onClick={() => setViewing(null)}>Close</button>}
        >
          <div className="adm-detail">
            <img src={viewing.image} alt="" className="adm-detail__img" />
            <div className="adm-detail__body">
              <h3>{viewing.name}</h3>
              <p className="adm-muted">{viewing.brand} · {viewing.categoryLabel || viewing.category}</p>
              <p className="adm-detail__desc">{viewing.description}</p>
              <dl className="adm-dl">
                <div><dt>Price</dt><dd>{formatMoney(viewing.price)}</dd></div>
                <div><dt>Stock</dt><dd>{viewing.stock}</dd></div>
                <div><dt>Rating</dt><dd>{viewing.rating} ({viewing.reviews})</dd></div>
                <div><dt>Featured</dt><dd>{viewing.featured ? 'Yes' : 'No'}</dd></div>
              </dl>
            </div>
          </div>
        </Modal>
      )}

      {deleting && (
        <Modal
          title="Delete product?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }
        >
          <p>“{deleting.name}” will be removed from the catalogue.</p>
        </Modal>
      )}
    </>
  );
}

export default AdminProducts;
