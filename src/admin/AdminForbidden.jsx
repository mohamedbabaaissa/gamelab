import { Link } from 'react-router-dom';
import { PageHeader } from './AdminUI';

/** Shown inside the admin shell when the signed-in staff member lacks the permission for a page. */
function AdminForbidden({ message = 'Your account does not have permission to use this section.' }) {
  return (
    <>
      <PageHeader title="Access denied" subtitle="403 — forbidden" />
      <section className="adm-card">
        <p>{message}</p>
        <p className="adm-muted">If you think this is a mistake, ask an administrator to update your permissions.</p>
        <div className="adm-formactions"><Link to="/" className="adm-btn">Back to the store</Link></div>
      </section>
    </>
  );
}

export default AdminForbidden;
