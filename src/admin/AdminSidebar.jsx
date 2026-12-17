import { NavLink, useNavigate } from 'react-router-dom';
import {
  IconDashboard, IconBox, IconOrders, IconUsers, IconTag, IconLayers, IconStar,
  IconSettings, IconLogout, IconClose, IconUserCog, IconBadge, IconKey, IconActivity,
} from './icons';
import { ADMIN_ROUTES, canOpenRoute } from '../auth/permissions';
import { useAuth } from '../auth/AuthContext';

const ICONS = {
  '/scott': IconDashboard, '/scott/products': IconBox, '/scott/orders': IconOrders,
  '/scott/customers': IconUsers, '/scott/categories': IconTag, '/scott/packs': IconLayers, '/scott/inventory': IconLayers,
  '/scott/reviews': IconStar, '/scott/employees': IconUserCog, '/scott/roles': IconBadge,
  '/scott/permissions': IconKey, '/scott/logs': IconActivity, '/scott/settings': IconSettings,
};

const initials = (name = '') => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || '?';

function AdminSidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Only show the pages this account may open (the routes themselves are guarded too).
  const nav = ADMIN_ROUTES.filter((route) => canOpenRoute(user, route));

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <>
      <div
        className={`adm-overlay ${open ? 'adm-overlay--show' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`adm-sidebar ${open ? 'adm-sidebar--open' : ''}`} aria-label="Admin navigation">
        <div className="adm-sidebar__top">
          <div className="adm-brand">
            <span className="adm-brand__mark" aria-hidden="true">G</span>
            <span className="adm-brand__text">
              GameLab <span>Admin</span>
            </span>
          </div>
          <button type="button" className="adm-iconbtn adm-sidebar__close" onClick={onClose} aria-label="Close menu">
            <IconClose />
          </button>
        </div>

        <nav className="adm-nav">
          {nav.map(({ label, to, end }) => {
            const Icon = ICONS[to];
            return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `adm-nav__link ${isActive ? 'adm-nav__link--active' : ''}`}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
            );
          })}
        </nav>

        <div className="adm-sidebar__bottom">
          <div className="adm-profile">
            <span className="adm-avatar" aria-hidden="true">{initials(user?.name)}</span>
            <div className="adm-profile__text">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button type="button" className="adm-logout" onClick={handleLogout}>
            <IconLogout />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
