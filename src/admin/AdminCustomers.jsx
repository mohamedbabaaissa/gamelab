import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, Modal, AsyncBoundary, ActionError } from './AdminUI';
import { IconSearch, IconTrash } from './icons';
import { formatMoney, formatDate } from './adminData';
import * as userService from '../services/userService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';

const initials = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

function AdminCustomers() {
  const query = useAsync(() => userService.list(), []);
  return (
    <AsyncBoundary query={query} label="Loading customers…">
      {query.data && <CustomersBody customers={query.data} setCustomers={query.setData} />}
    </AsyncBoundary>
  );
}

function CustomersBody({ customers, setCustomers }) {
  const { can } = useAuth();
  const canManage = can('customers.manage');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) =>
      (status === 'all' || c.status === status) &&
      (!q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)));
  }, [customers, query, status]);

  const toggleStatus = async (c) => {
    const next = c.status === 'Active' ? 'Disabled' : 'Active';
    try {
      const updated = await userService.setStatus(c.id, next);
      setCustomers((list) => list.map((x) => (x.id === c.id ? updated : x)));
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await userService.remove(deleting.id);
      setCustomers((list) => list.filter((x) => x.id !== deleting.id));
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
      <PageHeader title="Customers" subtitle={`${customers.length} registered customers.`} />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-toolbar">
          <label className="adm-search">
            <IconSearch />
            <input type="search" placeholder="Search by name or email…" value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search customers" />
          </label>
          <select className="adm-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="Active">Active</option>
            <option value="Disabled">Disabled</option>
          </select>
        </div>

        <div className="adm-tablewrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Customer</th><th>Email</th><th>Orders</th><th>Total Spent</th><th>Joined</th><th>Status</th>
                {canManage && <th className="adm-th-actions">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={canManage ? 7 : 6} className="adm-empty">No customers found.</td></tr>}
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="adm-cell-product">
                      <span className="adm-avatar adm-avatar--sm" aria-hidden="true">{initials(c.name)}</span>
                      <span className="adm-strong">{c.name}</span>
                    </div>
                  </td>
                  <td>{c.email}</td>
                  <td>{c.orders}</td>
                  <td className="adm-strong">{formatMoney(c.spent)}</td>
                  <td>{formatDate(c.joined)}</td>
                  <td><StatusBadge tone={c.status === 'Active' ? 'success' : 'neutral'}>{c.status}</StatusBadge></td>
                  {canManage && (
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-btn" onClick={() => toggleStatus(c)}>
                          {c.status === 'Active' ? 'Disable' : 'Enable'}
                        </button>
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

      {deleting && (
        <Modal
          title="Delete customer?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }
        >
          <p>The account of “{deleting.name}” will be deleted and they will be signed out.</p>
        </Modal>
      )}
    </>
  );
}

export default AdminCustomers;
