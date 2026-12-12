import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, AsyncBoundary } from './AdminUI';
import { IconAlert } from './icons';
import { LOW_STOCK_THRESHOLD, getStockStatus, makeSku, lastUpdatedFor, formatDate } from './adminData';
import * as productService from '../services/productService';
import useAsync from '../hooks/useAsync';

function AdminInventory() {
  const query = useAsync(() => productService.list(), []);
  return (
    <AsyncBoundary query={query} label="Loading inventory…">
      {query.data && <InventoryBody products={query.data} />}
    </AsyncBoundary>
  );
}

function InventoryBody({ products }) {
  const [lowOnly, setLowOnly] = useState(false);

  const rows = useMemo(
    () => products.map((p, i) => ({ ...p, sku: makeSku(p, i), updated: lastUpdatedFor(i) })),
    [products],
  );
  const lowCount = rows.filter((r) => r.stock <= LOW_STOCK_THRESHOLD).length;
  const visible = lowOnly ? rows.filter((r) => r.stock <= LOW_STOCK_THRESHOLD) : rows;

  return (
    <>
      <PageHeader title="Inventory" subtitle="Track stock levels across the catalogue." />

      {lowCount > 0 && (
        <p className="adm-alert adm-alert--warning" role="status">
          <IconAlert /> {lowCount} product{lowCount === 1 ? ' is' : 's are'} at or below {LOW_STOCK_THRESHOLD} units.
        </p>
      )}

      <section className="adm-card adm-card--flush">
        <div className="adm-toolbar">
          <label className="adm-check adm-check--inline">
            <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
            <span>Show low stock only</span>
          </label>
        </div>
        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr><th>Product</th><th>SKU</th><th>Stock</th><th>Status</th><th>Last Updated</th></tr>
            </thead>
            <tbody>
              {visible.length === 0 && <tr><td colSpan={5} className="adm-empty">Nothing to show.</td></tr>}
              {visible.map((r) => {
                const st = getStockStatus(r.stock);
                const low = r.stock <= LOW_STOCK_THRESHOLD;
                return (
                  <tr key={r.id} className={low ? 'adm-row--low' : ''}>
                    <td>
                      <div className="adm-cell-product">
                        <img src={r.image} alt="" className="adm-thumb" loading="lazy" />
                        <span className="adm-strong">{r.name}</span>
                      </div>
                    </td>
                    <td><code className="adm-code">{r.sku}</code></td>
                    <td className={low ? 'adm-stock--low' : ''}>{r.stock}</td>
                    <td><StatusBadge tone={st.tone}>{st.label}</StatusBadge></td>
                    <td>{formatDate(r.updated)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export default AdminInventory;
