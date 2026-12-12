import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import { IconMenu, IconStore } from './icons';
import { ADMIN_ROUTES } from '../auth/permissions';
import { useAuth } from '../auth/AuthContext';
import './admin.css';

const TITLES = {
  ...Object.fromEntries(ADMIN_ROUTES.map((r) => [r.to, r.label])),
  '/admin/products/add': 'Product',
};

/**
 * AdminLayout — completely separate dashboard shell (no storefront Header/Footer).
 * Only reachable by admins and employees (see RequireStaff in App.jsx). Each page loads its own
 * data through the services, so nothing is shared through this layout any more.
 */
function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { refresh } = useAuth();

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Re-check the account on every admin page change, so a permission change or a disabled account
  // made by an admin takes effect immediately (the real backend does this check on every request).
  useEffect(() => { refresh(); }, [pathname, refresh]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const previous = document.title;
    document.title = 'GameLab Admin';
    return () => { document.title = previous; };
  }, []);

  const title = TITLES[pathname.replace(/\/$/, '')] || 'Admin';

  return (
    <div className="adm">
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="adm-shell">
        <div className="adm-topbar">
          <button
            type="button"
            className="adm-iconbtn adm-topbar__menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <IconMenu />
          </button>
          <span className="adm-topbar__title">{title}</span>
          <Link to="/" className="adm-topbar__store">
            <IconStore /> <span>View store</span>
          </Link>
        </div>

        <main className="adm-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
