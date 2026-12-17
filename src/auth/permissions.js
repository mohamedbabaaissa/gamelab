/**
 * permissions.js — the shared RBAC "contract".
 *
 * The same names must be enforced by the future Express backend (middleware that checks
 * req.user.role / req.user.permissions). The frontend only uses them to decide what to
 * show — it is NEVER the real security boundary.
 *
 * Model
 *  - role:        'admin' | 'employee' | 'user'
 *  - admin:       implicitly has every permission, and is the only one who can manage
 *                 employees, roles, permissions (these are not grantable → no privilege escalation).
 *  - employee:    has exactly the permissions the admin ticked for them (user.permissions).
 *  - user:        no dashboard permissions at all.
 */
export const ROLES = { ADMIN: 'admin', EMPLOYEE: 'employee', USER: 'user' };

export const PERMISSION_GROUPS = [
  { key: 'dashboard',  label: 'Dashboard',  permissions: [
    { key: 'dashboard.view',  label: 'View statistics' },
  ] },
  { key: 'products',   label: 'Products',   permissions: [
    { key: 'products.view',   label: 'View products' },
    { key: 'products.create', label: 'Create products' },
    { key: 'products.edit',   label: 'Edit products' },
    { key: 'products.delete', label: 'Delete products' },
  ] },
  { key: 'orders',     label: 'Orders',     permissions: [
    { key: 'orders.view',     label: 'View orders' },
    { key: 'orders.manage',   label: 'Update order status' },
  ] },
  { key: 'customers',  label: 'Users / customers', permissions: [
    { key: 'customers.view',   label: 'View users' },
    { key: 'customers.manage', label: 'Disable / enable / delete users' },
  ] },
  { key: 'categories', label: 'Categories', permissions: [
    { key: 'categories.view',   label: 'View categories' },
    { key: 'categories.manage', label: 'Create, edit and delete categories' },
  ] },
  { key: 'inventory',  label: 'Inventory',  permissions: [
    { key: 'inventory.view',  label: 'View inventory' },
  ] },
  { key: 'reviews',    label: 'Reviews',    permissions: [
    { key: 'reviews.view',     label: 'View reviews' },
    { key: 'reviews.moderate', label: 'Approve and delete reviews' },
  ] },
  { key: 'packs',      label: 'Packs',      permissions: [
    { key: 'packs.view',      label: 'View packs' },
    { key: 'packs.manage',    label: 'Create, edit and delete packs' },
  ] },
  { key: 'logs',       label: 'Activity logs', permissions: [
    { key: 'logs.view',       label: 'View activity logs' },
  ] },
  { key: 'settings',   label: 'Settings',   permissions: [
    { key: 'settings.view',   label: 'View settings' },
    { key: 'settings.manage', label: 'Change settings' },
  ] },
];

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => p.key));
export const PERMISSION_LABELS = Object.fromEntries(
  PERMISSION_GROUPS.flatMap((g) => g.permissions.map((p) => [p.key, `${g.label}: ${p.label}`])),
);

export const isAdmin = (user) => user?.role === ROLES.ADMIN;
export const isStaff = (user) => user?.role === ROLES.ADMIN || user?.role === ROLES.EMPLOYEE;

/** Does this user hold the permission? (admin → always yes) */
export function hasPermission(user, permission) {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  if (user.role !== ROLES.EMPLOYEE) return false;
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}

/**
 * Cleans a permission list: drops unknown keys and makes sure that a "write" permission
 * always comes with its group's "view" permission (you cannot edit what you cannot open).
 */
export function normalizePermissions(list = []) {
  const valid = new Set(list.filter((p) => ALL_PERMISSIONS.includes(p)));
  PERMISSION_GROUPS.forEach((g) => {
    const view = `${g.key}.view`;
    if (g.key === 'dashboard') return;
    const hasWrite = g.permissions.some((p) => p.key !== view && valid.has(p.key));
    if (hasWrite && ALL_PERMISSIONS.includes(view)) valid.add(view);
  });
  return ALL_PERMISSIONS.filter((p) => valid.has(p));
}

/**
 * Admin area route table: which permission opens which page.
 * `admin: true` = admin only. Used by the sidebar AND by the route guards.
 */
export const ADMIN_ROUTES = [
  { to: '/scott',               label: 'Dashboard',   permission: 'dashboard.view', end: true },
  { to: '/scott/products',      label: 'Products',    permission: 'products.view' },
  { to: '/scott/orders',        label: 'Orders',      permission: 'orders.view' },
  { to: '/scott/customers',     label: 'Customers',   permission: 'customers.view' },
  { to: '/scott/categories',    label: 'Categories',  permission: 'categories.view' },
  { to: '/scott/packs',         label: 'Packs',       permission: 'packs.view' },
  { to: '/scott/inventory',     label: 'Inventory',   permission: 'inventory.view' },
  { to: '/scott/reviews',       label: 'Reviews',     permission: 'reviews.view' },
  { to: '/scott/employees',     label: 'Employees',   admin: true },
  { to: '/scott/roles',         label: 'Roles',       admin: true },
  { to: '/scott/permissions',   label: 'Permissions', admin: true },
  { to: '/scott/logs',          label: 'Activity Logs', permission: 'logs.view' },
  { to: '/scott/settings',      label: 'Settings',    permission: 'settings.view' },
];

export const canOpenRoute = (user, route) =>
  route.admin ? isAdmin(user) : hasPermission(user, route.permission);

/** First admin page this user may open (used to redirect employees without dashboard access). */
export const firstAllowedAdminRoute = (user) =>
  ADMIN_ROUTES.find((r) => canOpenRoute(user, r))?.to ?? null;

/** Tick / un-tick one permission, keeping the view-dependency rule (un-ticking "view" clears its group). */
export function togglePermission(list, key) {
  const next = new Set(list);
  if (next.has(key)) {
    next.delete(key);
    if (key.endsWith('.view')) {
      const group = key.split('.')[0];
      ALL_PERMISSIONS.filter((p) => p.startsWith(`${group}.`)).forEach((p) => next.delete(p));
    }
  } else {
    next.add(key);
  }
  return normalizePermissions([...next]);
}
