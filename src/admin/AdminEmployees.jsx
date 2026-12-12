import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, Modal, AsyncBoundary, ActionError } from './AdminUI';
import PermissionPicker from './PermissionPicker';
import { IconPlus, IconEye, IconEdit, IconTrash, IconSearch } from './icons';
import { formatDate } from './adminData';
import * as employeeService from '../services/employeeService';
import * as roleService from '../services/roleService';
import useAsync from '../hooks/useAsync';
import { PERMISSION_LABELS } from '../auth/permissions';

const initials = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
const blank = { name: '', email: '', phone: '', password: '', roleId: '', permissions: [] };

function AdminEmployees() {
  const query = useAsync(async () => {
    const [employees, roles] = await Promise.all([employeeService.list(), roleService.list()]);
    return { employees, roles };
  }, []);
  return (
    <AsyncBoundary query={query} label="Loading employees…">
      {query.data && <EmployeesBody data={query.data} setData={query.setData} />}
    </AsyncBoundary>
  );
}

function EmployeesBody({ data, setData }) {
  const { employees, roles } = data;
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(null); // { mode: 'add' | 'edit', employee? }
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [viewing, setViewing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const roleName = (id) => roles.find((r) => r.id === id)?.name;

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => !q || e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q));
  }, [employees, search]);

  const openAdd = () => { setForm(blank); setErrors({}); setFormError(''); setDialog({ mode: 'add' }); };
  const openEdit = (employee) => {
    setForm({
      name: employee.name, email: employee.email, phone: employee.phone || '', password: '',
      roleId: employee.roleId || '', permissions: employee.permissions || [],
    });
    setErrors({}); setFormError(''); setDialog({ mode: 'edit', employee });
  };

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  // Choosing a role pre-fills the permission checkboxes (they can still be changed one by one).
  const chooseRole = (e) => {
    const roleId = e.target.value;
    const role = roles.find((r) => r.id === roleId);
    setForm((f) => ({ ...f, roleId, permissions: role ? role.permissions : f.permissions }));
  };

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = 'Enter the full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) er.email = 'Enter a valid email.';
    if (dialog.mode === 'add' && !form.password) er.password = 'Set a starting password.';
    if (form.password && (form.password.length < 8 || !/\d/.test(form.password) || !/[A-Za-z]/.test(form.password))) {
      er.password = 'At least 8 characters, with a letter and a number.';
    }
    return er;
  };

  const save = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setFormError('');
    try {
      if (dialog.mode === 'add') {
        const created = await employeeService.create(form);
        setData((d) => ({ ...d, employees: [...d.employees, created] }));
      } else {
        const updated = await employeeService.update(dialog.employee.id, form);
        setData((d) => ({ ...d, employees: d.employees.map((x) => (x.id === updated.id ? updated : x)) }));
      }
      setDialog(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (employee) => {
    try {
      const updated = await employeeService.setStatus(employee.id, employee.status === 'active' ? 'disabled' : 'active');
      setData((d) => ({ ...d, employees: d.employees.map((x) => (x.id === updated.id ? updated : x)) }));
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await employeeService.remove(deleting.id);
      setData((d) => ({ ...d, employees: d.employees.filter((x) => x.id !== deleting.id) }));
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  const cls = (k) => `adm-field ${errors[k] ? 'adm-field--error' : ''}`;

  return (
    <>
      <PageHeader
        title="Employees"
        subtitle={`${employees.length} employee account${employees.length === 1 ? '' : 's'} — you decide what each one can do.`}
        actions={<button type="button" className="adm-btn adm-btn--primary" onClick={openAdd}><IconPlus /> Add Employee</button>}
      />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-toolbar">
          <label className="adm-search">
            <IconSearch />
            <input type="search" placeholder="Search by name or email…" value={search}
              onChange={(e) => setSearch(e.target.value)} aria-label="Search employees" />
          </label>
        </div>
        <div className="adm-tablewrap">
          <table className="adm-table adm-table--wide">
            <thead>
              <tr><th>Employee</th><th>Role</th><th>Permissions</th><th>Status</th><th className="adm-th-actions">Actions</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={5} className="adm-empty">{employees.length ? 'No employees match your search.' : 'No employees yet. Add the first one.'}</td></tr>}
              {rows.map((e) => (
                <tr key={e.id}>
                  <td>
                    <div className="adm-cell-product">
                      <span className="adm-avatar adm-avatar--sm" aria-hidden="true">{initials(e.name)}</span>
                      <div>
                        <span className="adm-strong">{e.name}</span>
                        <span className="adm-muted adm-block">{e.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>{roleName(e.roleId) || <span className="adm-muted">Custom</span>}</td>
                  <td>{e.permissions.length} of {Object.keys(PERMISSION_LABELS).length}</td>
                  <td><StatusBadge tone={e.status === 'active' ? 'success' : 'neutral'}>{e.status === 'active' ? 'Active' : 'Disabled'}</StatusBadge></td>
                  <td>
                    <div className="adm-actions">
                      <button type="button" className="adm-iconbtn" aria-label={`View ${e.name}`} onClick={() => setViewing(e)}><IconEye /></button>
                      <button type="button" className="adm-iconbtn" aria-label={`Edit ${e.name}`} onClick={() => openEdit(e)}><IconEdit /></button>
                      <button type="button" className="adm-btn" onClick={() => toggleStatus(e)}>{e.status === 'active' ? 'Disable' : 'Enable'}</button>
                      <button type="button" className="adm-iconbtn adm-iconbtn--danger" aria-label={`Delete ${e.name}`} onClick={() => setDeleting(e)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {dialog && (
        <Modal
          wide
          title={dialog.mode === 'add' ? 'Add Employee' : 'Edit Employee'}
          onClose={() => setDialog(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" form="employee-form" className="adm-btn adm-btn--primary" disabled={busy}>
                {busy ? 'Saving…' : 'Save employee'}
              </button>
            </>
          }
        >
          <form id="employee-form" onSubmit={save} noValidate className="adm-form">
            <ActionError message={formError} />
            <div className="adm-form__two">
              <div className={cls('name')}>
                <label htmlFor="emp-name">Full name</label>
                <input id="emp-name" value={form.name} onChange={set('name')} autoFocus />
                {errors.name && <p className="adm-field__err">{errors.name}</p>}
              </div>
              <div className={cls('email')}>
                <label htmlFor="emp-email">Email</label>
                <input id="emp-email" type="email" value={form.email} onChange={set('email')} />
                {errors.email && <p className="adm-field__err">{errors.email}</p>}
              </div>
            </div>
            <div className="adm-form__two">
              <div className="adm-field">
                <label htmlFor="emp-phone">Phone (optional)</label>
                <input id="emp-phone" value={form.phone} onChange={set('phone')} />
              </div>
              <div className={cls('password')}>
                <label htmlFor="emp-pass">{dialog.mode === 'add' ? 'Starting password' : 'New password (optional)'}</label>
                <input id="emp-pass" type="password" autoComplete="new-password" value={form.password} onChange={set('password')}
                  placeholder={dialog.mode === 'edit' ? 'Leave empty to keep the current one' : ''} />
                {errors.password && <p className="adm-field__err">{errors.password}</p>}
              </div>
            </div>
            <div className="adm-field">
              <label htmlFor="emp-role">Role</label>
              <select id="emp-role" value={form.roleId} onChange={chooseRole}>
                <option value="">Custom (no role template)</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <p className="adm-note">Picking a role fills in its permissions below. You can still tick or untick individual permissions.</p>
            </div>
            <div className="adm-field">
              <span className="adm-strong">Permissions</span>
              <PermissionPicker idPrefix="emp" value={form.permissions} onChange={(permissions) => setForm((f) => ({ ...f, permissions }))} />
            </div>
          </form>
        </Modal>
      )}

      {viewing && (
        <Modal title="Employee details" onClose={() => setViewing(null)}
          footer={<button type="button" className="adm-btn" onClick={() => setViewing(null)}>Close</button>}>
          <dl className="adm-dl">
            <div><dt>Name</dt><dd>{viewing.name}</dd></div>
            <div><dt>Email</dt><dd>{viewing.email}</dd></div>
            <div><dt>Phone</dt><dd>{viewing.phone || '—'}</dd></div>
            <div><dt>Role</dt><dd>{roleName(viewing.roleId) || 'Custom'}</dd></div>
            <div><dt>Status</dt><dd>{viewing.status === 'active' ? 'Active' : 'Disabled'}</dd></div>
            <div><dt>Created</dt><dd>{formatDate(viewing.createdAt)}</dd></div>
          </dl>
          <h3 className="adm-perms__title" style={{ marginTop: 'var(--space-4)' }}>Permissions</h3>
          {viewing.permissions.length === 0
            ? <p className="adm-muted">No permissions assigned.</p>
            : <div className="adm-chips">{viewing.permissions.map((p) => <span key={p} className="adm-chip">{PERMISSION_LABELS[p]}</span>)}</div>}
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete employee?" onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }>
          <p>The account of “{deleting.name}” will be deleted and they will be signed out immediately. If you only want to pause access, disable the account instead.</p>
        </Modal>
      )}
    </>
  );
}

export default AdminEmployees;
