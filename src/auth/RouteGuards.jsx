/**
 * Route guards (UX layer — the backend must enforce the same rules).
 *
 *  <GuestOnly>          login / register: signed-in people are sent to their own area
 *  <RequireAuth>        any signed-in account
 *  <RequireStaff>       admin or employee only (the whole /scott area)
 *  <RequirePermission>  a single admin page: needs a permission, or admin only
 */
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { firstAllowedAdminRoute } from './permissions';
import Forbidden from '../pages/forbidden/Forbidden';
import AdminForbidden from '../admin/AdminForbidden';
import { PageLoading } from '../components/DataState';

export const homeFor = (user) => (user?.role === 'admin' || user?.role === 'employee' ? '/scott' : '/');

export function GuestOnly({ children }) {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const from = useLocation().state?.from;
  if (loading) return <PageLoading label={t('state.checkingSession')} />;
  // After signing in: staff → dashboard, customers → the page they were trying to open (or the storefront home).
  if (user) return <Navigate to={user.role === 'user' && from ? from : homeFor(user)} replace />;
  return children;
}

export function RequireAuth({ children }) {
  const { t } = useI18n();
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoading label={t('state.checkingSession')} />;
  if (!user) return <Navigate to="/ramona" replace state={{ from: location.pathname }} />;
  return children;
}

export function RequireStaff({ children }) {
  const { t } = useI18n();
  const { user, loading, isStaff } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoading label={t('state.checkingSession')} />;
  if (!user) return <Navigate to="/ramona" replace state={{ from: location.pathname }} />;
  if (!isStaff) return <Forbidden />;
  return children;
}

/** Use inside the admin layout: `permission` string, `anyOf` array, or `adminOnly`. */
export function RequirePermission({ permission, anyOf, adminOnly, children }) {
  const { can, isAdmin } = useAuth();
  let allowed;
  if (adminOnly) allowed = isAdmin;
  else if (anyOf) allowed = anyOf.some(can);
  else allowed = can(permission);

  if (!allowed) return <AdminForbidden />;
  return children;
}

/** /scott index: dashboard if allowed, otherwise the first page this employee may open. */
export function AdminHome({ children }) {
  const { user, can } = useAuth();
  if (can('dashboard.view')) return children;
  const target = firstAllowedAdminRoute(user);
  if (target && target !== '/scott') return <Navigate to={target} replace />;
  return <AdminForbidden message="Your account has no admin permissions yet. Ask an administrator to assign some." />;
}
