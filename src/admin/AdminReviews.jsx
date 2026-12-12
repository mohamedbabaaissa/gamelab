import { useState } from 'react';
import { PageHeader, StatusBadge, Stars, Modal, AsyncBoundary, ActionError } from './AdminUI';
import { IconCheck, IconTrash } from './icons';
import { formatDate } from './adminData';
import * as reviewService from '../services/reviewService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';

function AdminReviews() {
  const query = useAsync(() => reviewService.listAll(), []);
  return (
    <AsyncBoundary query={query} label="Loading reviews…">
      {query.data && <ReviewsBody reviews={query.data} setReviews={query.setData} />}
    </AsyncBoundary>
  );
}

function ReviewsBody({ reviews, setReviews }) {
  const { can } = useAuth();
  const canModerate = can('reviews.moderate');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('All');
  const [deleting, setDeleting] = useState(null);

  const visible = filter === 'All' ? reviews : reviews.filter((r) => r.status === filter);
  const count = (s) => (s === 'All' ? reviews.length : reviews.filter((r) => r.status === s).length);

  const approve = async (id) => {
    try {
      await reviewService.approve(id);
      setReviews((l) => l.map((r) => (r.id === id ? { ...r, status: 'Approved' } : r)));
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await reviewService.remove(deleting.id);
      setReviews((l) => l.filter((r) => r.id !== deleting.id));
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
      <PageHeader title="Reviews" subtitle="Moderate customer reviews." />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-tabs" role="tablist" aria-label="Filter reviews">
          {['All', 'Pending', 'Approved'].map((s) => (
            <button key={s} type="button" role="tab" aria-selected={filter === s}
              className={`adm-tabs__btn ${filter === s ? 'adm-tabs__btn--on' : ''}`}
              onClick={() => setFilter(s)}>
              {s} <span className="adm-tabs__count">{count(s)}</span>
            </button>
          ))}
        </div>

        <div className="adm-tablewrap">
          <table className="adm-table adm-table--wide">
            <thead>
              <tr><th>Customer</th><th>Product</th><th>Rating</th><th>Review</th><th>Date</th><th>Status</th>{canModerate && <th className="adm-th-actions">Actions</th>}</tr>
            </thead>
            <tbody>
              {visible.length === 0 && <tr><td colSpan={canModerate ? 7 : 6} className="adm-empty">No reviews here.</td></tr>}
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="adm-cell-product">
                      <img src={r.avatarUrl} alt="" className="adm-thumb adm-thumb--round" loading="lazy" />
                      <span className="adm-strong">{r.customerName}</span>
                    </div>
                  </td>
                  <td className="adm-cell-clip">{r.productName}</td>
                  <td><Stars value={r.rating} /></td>
                  <td className="adm-cell-review">
                    <span className="adm-strong adm-block">{r.title}</span>
                    <span className="adm-muted adm-clamp">{r.body}</span>
                  </td>
                  <td>{formatDate(r.date)}</td>
                  <td><StatusBadge tone={r.status === 'Approved' ? 'success' : 'warning'}>{r.status}</StatusBadge></td>
                  {canModerate && (
                    <td>
                      <div className="adm-actions">
                        <button type="button" className="adm-iconbtn adm-iconbtn--ok" aria-label={`Approve review by ${r.customerName}`}
                          onClick={() => approve(r.id)} disabled={r.status === 'Approved'}><IconCheck /></button>
                        <button type="button" className="adm-iconbtn adm-iconbtn--danger" aria-label={`Delete review by ${r.customerName}`}
                          onClick={() => setDeleting(r)}><IconTrash /></button>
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
        <Modal title="Delete review?" onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }>
          <p>The review “{deleting.title}” will be deleted.</p>
        </Modal>
      )}
    </>
  );
}

export default AdminReviews;
