import { useState } from 'react';
import { PageHeader, Modal, AsyncBoundary, ActionError } from './AdminUI';
import PermissionPicker from './PermissionPicker';
import { IconPlus, IconEdit, IconTrash } from './icons';
import * as roleService from '../services/roleService';
import * as employeeService from '../services/employeeService';
import useAsync from '../hooks/useAsync';
import { ALL_PERMISSIONS } from '../auth/permissions';

const blank = { name: '', description: '', permissions: [] };

function AdminRoles() {
  const query = useAsync(async () => {
    const [roles, employees] = await Promise.all([roleService.list(), employeeService.list()]);
    return { roles, employees };
  }, []);
  return (
    <AsyncBoundary query={query} label="Loading roles…">
      {query.data && <RolesBody data={query.data} reload={query.reload} />}
    </AsyncBoundary>
  );
}

function RolesBody({ data, reload }) {
  const { roles, employees } = data;
  const [dialog, setDialog] = useState(null); // { mode, role? }
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const usedBy = (id) => employees.filter((e) => e.roleId === id).length;

  const openAdd = () => { setForm(blank); setError(''); setDialog({ mode: 'add' }); };
  const openEdit = (role) => {
    setForm({ name: role.name, description: role.description || '', permissions: role.permissions });
    setError(''); setDialog({ mode: 'edit', role });
  };

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) { setError('Enter a role name.'); return; }
    setBusy(true);
    try {
      if (dialog.mode === 'add') await roleService.create(form);
      else await roleService.update(dialog.role.id, form);
      setDialog(null);
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await roleService.remove(deleting.id);
      setActionError('');
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Roles"
        subtitle="Roles are ready-made bundles of permissions you can give to employees."
        actions={<button type="button" className="adm-btn adm-btn--primary" onClick={openAdd}><IconPlus /> Add Role</button>}
      />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-tablewrap">
          <table className="adm-table adm-table--wide">
            <thead>
              <tr><th>Role</th><th>Description</th><th>Permissions</th><th>Employees</th><th className="adm-th-actions">Actions</th></tr>
            </thead>
            <tbody>
              {roles.length === 0 && <tr><td colSpan={5} className="adm-empty">No roles yet.</td></tr>}
              {roles.map((r) => (
                <tr key={r.id}>
                  <td className="adm-strong">{r.name}</td>
                  <td className="adm-cell-clip">{r.description || <span className="adm-muted">—</span>}</td>
                  <td>{r.permissions.length} of {ALL_PERMISSIONS.length}</td>
                  <td>{usedBy(r.id)}</td>
                  <td>
                    <div className="adm-actions">
                      <button type="button" className="adm-iconbtn" aria-label={`Edit ${r.name}`} onClick={() => openEdit(r)}><IconEdit /></button>
                      <button type="button" className="adm-iconbtn adm-iconbtn--danger" aria-label={`Delete ${r.name}`} onClick={() => setDeleting(r)}><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="adm-note">Changing a role does not change employees that already use it — their individual permissions are edited under Employees or Permissions.</p>

      {dialog && (
        <Modal
          wide
          title={dialog.mode === 'add' ? 'Add Role' : 'Edit Role'}
          onClose={() => setDialog(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDialog(null)}>Cancel</button>
              <button type="submit" form="role-form" className="adm-btn adm-btn--primary" disabled={busy}>Save role</button>
            </>
          }
        >
          <form id="role-form" onSubmit={save} noValidate className="adm-form">
            <div className={`adm-field ${error ? 'adm-field--error' : ''}`}>
              <label htmlFor="role-name">Role name</label>
              <input id="role-name" value={form.name} autoFocus
                onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); setError(''); }} placeholder="e.g. Support Agent" />
              {error && <p className="adm-field__err">{error}</p>}
            </div>
            <div className="adm-field">
              <label htmlFor="role-desc">Description (optional)</label>
              <input id="role-desc" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="adm-field">
              <span className="adm-strong">Permissions</span>
              <PermissionPicker idPrefix="role" value={form.permissions} onChange={(permissions) => setForm((f) => ({ ...f, permissions }))} />
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete role?" onClose={() => setDeleting(null)}
          footer={
            <>
              <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
              <button type="button" className="adm-btn adm-btn--danger" onClick={confirmDelete} disabled={busy}>Delete</button>
            </>
          }>
          <p>“{deleting.name}” will be deleted.{usedBy(deleting.id) ? ` The ${usedBy(deleting.id)} employee(s) using it keep their current permissions.` : ''}</p>
        </Modal>
      )}
    </>
  );
}

export default AdminRoles;
