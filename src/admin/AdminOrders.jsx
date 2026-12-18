import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, Modal, AsyncBoundary, ActionError } from './AdminUI';
import { IconEye } from './icons';
import {
  ORDER_STATUS_LIST, ORDER_TONE, PAYMENT_TONE, formatMoney, formatDate,
} from './adminData';
import * as orderService from '../services/orderService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';
import { colorLabel } from '../utils/productOptions';

function AdminOrders() {
  const query = useAsync(() => orderService.listAll(), []);
  return (
    <AsyncBoundary query={query} label="Loading orders…">
      {query.data && <OrdersBody orders={query.data} setOrders={query.setData} />}
    </AsyncBoundary>
  );
}

function OrdersBody({ orders, setOrders }) {
  const { can } = useAuth();
  const canManage = can('orders.manage');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('All');
  const [viewingId, setViewingId] = useState(null);

  const counts = useMemo(() => {
    const c = { All: orders.length };
    ORDER_STATUS_LIST.forEach((s) => { c[s] = orders.filter((o) => o.status === s).length; });
    return c;
  }, [orders]);

  const visible = filter === 'All' ? orders : orders.filter((o) => o.status === filter);
  const viewing = orders.find((o) => o.id === viewingId) || null;

  const setStatus = async (id, status) => {
    try {
      await orderService.updateStatus(id, status);
      setOrders((list) => status === 'Cancelled'
        ? list.filter((o) => o.id !== id)
        : list.map((o) => (o.id === id ? { ...o, status } : o)));
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    }
  };

  const summary = (o) => {
    const first = o.items[0];
    const options = [first.options?.color ? colorLabel(first.options.color) : '', first.options?.length].filter(Boolean).join(' · ');
    const label = `${first.name}${options ? ` (${options})` : ''}`;
    return o.items.length > 1 ? `${label} +${o.items.length - 1} more` : label;
  };

  return (
    <>
      <PageHeader title="Orders" subtitle="Review and update customer orders." />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-tabs" role="tablist" aria-label="Filter orders by status">
          {['All', ...ORDER_STATUS_LIST].map((s) => (
            <button key={s} type="button" role="tab" aria-selected={filter === s}
              className={`adm-tabs__btn ${filter === s ? 'adm-tabs__btn--on' : ''}`}
              onClick={() => setFilter(s)}>
              {s} <span className="adm-tabs__count">{counts[s]}</span>
            </button>
          ))}
        </div>

        <div className="adm-tablewrap">
          <table className="adm-table adm-table--wide">
            <thead>
              <tr>
                <th>Order ID</th><th>Customer</th><th>Products</th><th>Date</th>
                <th>Total</th><th>Payment</th><th>Status</th><th className="adm-th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && <tr><td colSpan={8} className="adm-empty">No orders with this status.</td></tr>}
              {visible.map((o) => (
                <tr key={o.id}>
                  <td className="adm-strong">#{o.id}</td>
                  <td>
                    <span className="adm-block">{o.customer}</span>
                    <span className="adm-muted adm-block">{o.email}</span>
                  </td>
                  <td className="adm-cell-clip">{summary(o)}</td>
                  <td>{formatDate(o.date)}</td>
                  <td className="adm-strong">{formatMoney(o.total)}</td>
                  <td>
                    <span className="adm-block">{o.method}</span>
                    <StatusBadge tone={PAYMENT_TONE[o.payState]}>{o.payState}</StatusBadge>
                  </td>
                  <td>
                    <select className={`adm-statusselect adm-statusselect--${ORDER_TONE[o.status]}`}
                      value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}
                      disabled={!canManage}
                      aria-label={`Status for order ${o.id}`}>
                      {ORDER_STATUS_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="adm-actions">
                      <button type="button" className="adm-iconbtn" aria-label={`View order ${o.id}`} onClick={() => setViewingId(o.id)}><IconEye /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {viewing && (
        <Modal title={`Order #${viewing.id}`} onClose={() => setViewingId(null)}
          footer={<button type="button" className="adm-btn" onClick={() => setViewingId(null)}>Close</button>}>
          <p className="adm-muted">{viewing.customer} · {formatDate(viewing.date)}</p>
          <ul className="adm-lines">
            {viewing.items.map((i) => (
              <li key={`${i.productId}-${i.options?.color || ''}-${i.options?.length || ''}`}>
                <img src={i.image} alt="" className="adm-thumb adm-thumb--sm" />
                <span className="adm-lines__name">{i.name}</span>
                {(i.options?.color || i.options?.length) && <span className="adm-muted">{[i.options.color ? colorLabel(i.options.color) : '', i.options.length].filter(Boolean).join(' · ')}</span>}
                <span className="adm-muted">×{i.qty}</span>
                <span className="adm-strong">{formatMoney(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="adm-lines__total"><span>Total</span><strong>{formatMoney(viewing.total)}</strong></div>
          <div className="adm-lines__badges">
            <StatusBadge tone={PAYMENT_TONE[viewing.payState]}>{viewing.method} · {viewing.payState}</StatusBadge>
            <StatusBadge tone={ORDER_TONE[viewing.status]}>{viewing.status}</StatusBadge>
          </div>
        </Modal>
      )}
    </>
  );
}

export default AdminOrders;
