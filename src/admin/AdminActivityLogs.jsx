import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, AsyncBoundary } from './AdminUI';
import { IconSearch } from './icons';
import { formatDateTime } from './adminData';
import * as activityLogService from '../services/activityLogService';
import useAsync from '../hooks/useAsync';

const ACTION_LABELS = {
  'auth.login': 'Signed in', 'auth.login_failed': 'Failed sign-in', 'auth.logout': 'Signed out',
  'auth.register': 'Registered', 'profile.update': 'Updated profile', 'profile.password': 'Changed password',
  'product.create': 'Created product', 'product.update': 'Updated product', 'product.delete': 'Deleted product',
  'category.create': 'Created category', 'category.update': 'Updated category', 'category.delete': 'Deleted category',
  'order.status': 'Changed order status', 'review.approve': 'Approved review', 'review.delete': 'Deleted review',
  'user.enable': 'Enabled user', 'user.disable': 'Disabled user', 'user.delete': 'Deleted user',
  'employee.create': 'Created employee', 'employee.update': 'Updated employee', 'employee.enable': 'Enabled employee',
  'employee.disable': 'Disabled employee', 'employee.delete': 'Deleted employee',
  'role.create': 'Created role', 'role.update': 'Updated role', 'role.delete': 'Deleted role',
  'settings.update': 'Changed settings',
};
const tone = (action) => {
  if (action.endsWith('failed') || action.endsWith('delete') || action.endsWith('disable')) return 'danger';
  if (action.endsWith('create') || action === 'auth.register') return 'success';
  if (action.startsWith('auth.')) return 'info';
  return 'neutral';
};
const MAX_ROWS = 100;

function AdminActivityLogs() {
  const query = useAsync(() => activityLogService.list(), []);
  return (
    <AsyncBoundary query={query} label="Loading activity logs…">
      {query.data && <LogsBody logs={query.data} reload={query.reload} />}
    </AsyncBoundary>
  );
}

function LogsBody({ logs, reload }) {
  const [search, setSearch] = useState('');
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? logs.filter((l) => [l.actorName, l.action, ACTION_LABELS[l.action], l.target, l.details].some((v) => (v || '').toLowerCase().includes(q)))
      : logs;
    return list.slice(0, MAX_ROWS);
  }, [logs, search]);

  return (
    <>
      <PageHeader
        title="Activity Logs"
        subtitle="Who did what, newest first."
        actions={<button type="button" className="adm-btn" onClick={reload}>Refresh</button>}
      />
      <section className="adm-card adm-card--flush">
        <div className="adm-toolbar">
          <label className="adm-search">
            <IconSearch />
            <input type="search" placeholder="Search by person, action or target…" value={search}
              onChange={(e) => setSearch(e.target.value)} aria-label="Search activity logs" />
          </label>
        </div>
        <div className="adm-tablewrap">
          <table className="adm-table adm-table--wide">
            <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={5} className="adm-empty">No activity recorded yet.</td></tr>}
              {rows.map((l) => (
                <tr key={l.id}>
                  <td className="adm-nowrap">{formatDateTime(l.at)}</td>
                  <td>
                    <span className="adm-strong adm-block">{l.actorName}</span>
                    <span className="adm-muted adm-block">{l.actorRole}</span>
                  </td>
                  <td><StatusBadge tone={tone(l.action)}>{ACTION_LABELS[l.action] || l.action}</StatusBadge></td>
                  <td className="adm-cell-clip">{l.target || '—'}</td>
                  <td className="adm-cell-clip">{l.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {logs.length > MAX_ROWS && !search && <p className="adm-note">Showing the latest {MAX_ROWS} of {logs.length} entries.</p>}
    </>
  );
}

export default AdminActivityLogs;
