import { PERMISSION_GROUPS, togglePermission } from '../auth/permissions';

/**
 * PermissionPicker — grouped checkboxes for choosing individual permissions.
 * `value` is an array of permission keys, `onChange` receives the new array.
 * Rules: ticking a "write" permission also ticks that group's "view"; un-ticking "view" clears the group.
 */
function PermissionPicker({ value, onChange, idPrefix = 'perm', disabled = false }) {
  const selected = new Set(value);

  const toggle = (key) => onChange(togglePermission(value, key));

  return (
    <div className="adm-perms">
      {PERMISSION_GROUPS.map((group) => (
        <fieldset key={group.key} className="adm-perms__group" disabled={disabled}>
          <legend className="adm-perms__title">{group.label}</legend>
          <div className="adm-perms__list">
            {group.permissions.map((p) => (
              <label key={p.key} className="adm-check adm-check--inline" htmlFor={`${idPrefix}-${p.key}`}>
                <input
                  id={`${idPrefix}-${p.key}`} type="checkbox"
                  checked={selected.has(p.key)} onChange={() => toggle(p.key)}
                />
                <span>{p.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export default PermissionPicker;
