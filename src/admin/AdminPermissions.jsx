import { useState } from 'react';
import { PageHeader, AsyncBoundary, ActionError } from './AdminUI';
import * as employeeService from '../services/employeeService';
import useAsync from '../hooks/useAsync';
import { PERMISSION_GROUPS, togglePermission } from '../auth/permissions';

function AdminPermissions() {
  const query = useAsync(() => employeeService.list(), []);
  return (
    <AsyncBoundary query={query} label="Loading permissions…">
      {query.data && <PermissionsBody employees={query.data} setEmployees={query.setData} />}
    </AsyncBoundary>
  );
}

/** Matrix: one column per employee, one row per permission. Ticking a box saves immediately. */
function PermissionsBody({ employees, setEmployees }) {
  const [actionError, setActionError] = useState('');
  const [pending, setPending] = useState(null); // `${employeeId}:${permission}` being saved

  const toggle = async (employee, key) => {
    setPending(`${employee.id}:${key}`);
    try {
      const updated = await employeeService.update(employee.id, {
        name: employee.name, email: employee.email, phone: employee.phone,
        roleId: employee.roleId, permissions: togglePermission(employee.permissions, key),
      });
      setEmployees((list) => list.map((e) => (e.id === updated.id ? updated : e)));
      setActionError('');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setPending(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Permissions"
        subtitle="Fine-tune what each employee can do. Changes are saved as soon as you tick a box."
      />
      <ActionError message={actionError} onClose={() => setActionError('')} />

      <section className="adm-card adm-card--flush">
        <div className="adm-tablewrap">
          <table className="adm-table adm-table--wide adm-matrix">
            <thead>
              <tr>
                <th>Permission</th>
                <th>Admin</th>
                {employees.map((e) => <th key={e.id} className="adm-nowrap">{e.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 && (
                <tr><td colSpan={2} className="adm-empty">No employees yet. Create one under Employees.</td></tr>
              )}
              {PERMISSION_GROUPS.map((group) => (
                [
                  <tr key={group.key}><td colSpan={employees.length + 2} className="adm-perms__title">{group.label}</td></tr>,
                  ...group.permissions.map((p) => (
                    <tr key={p.key}>
                      <td>{p.label}</td>
                      <td><span className="adm-yes" aria-label="Always allowed">✓</span></td>
                      {employees.map((e) => (
                        <td key={e.id}>
                          <input
                            type="checkbox"
                            checked={e.permissions.includes(p.key)}
                            disabled={pending === `${e.id}:${p.key}`}
                            onChange={() => toggle(e, p.key)}
                            aria-label={`${p.label} for ${e.name}`}
                          />
                        </td>
                      ))}
                    </tr>
                  )),
                ]
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="adm-note">Employees, Roles and this Permissions page are always administrator-only and can't be granted to employees.</p>
    </>
  );
}

export default AdminPermissions;
