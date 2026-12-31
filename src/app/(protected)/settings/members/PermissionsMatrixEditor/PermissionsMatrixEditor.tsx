'use client';

import { useMemo } from 'react';
import { IPermissionsMatrixEditorProps } from './types';

const ACTION_ORDER = ['create', 'read', 'update', 'delete'];

export default function PermissionsMatrixEditor({
  permissions,
  onChange,
  disabled = false,
}: IPermissionsMatrixEditorProps) {
  const resources = useMemo(
    () => Object.keys(permissions).sort(),
    [permissions],
  );

  const actionColumns = useMemo(() => {
    const set = new Set<string>(ACTION_ORDER);
    for (const resKey of resources) {
      for (const actKey of Object.keys(permissions[resKey] ?? {})) {
        set.add(actKey);
      }
    }
    return Array.from(set);
  }, [permissions, resources]);

  const toggleAction = (resource: string, action: string) => {
    const currentResource = permissions[resource] ?? {};
    const nextValue = !Boolean(currentResource[action]);
    onChange({
      ...permissions,
      [resource]: {
        ...currentResource,
        [action]: nextValue,
      },
    });
  };

  if (resources.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400">
        No permission resources loaded yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 uppercase">
          <tr>
            <th className="px-3.5 py-2.5 font-bold">Resource</th>
            {actionColumns.map((col) => (
              <th key={col} className="px-3 py-2.5 font-bold text-center">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {resources.map((resource) => (
            <tr key={resource}>
              <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-700 dark:text-slate-200">
                {resource}
              </td>
              {actionColumns.map((action) => {
                const exists = Object.prototype.hasOwnProperty.call(
                  permissions[resource] ?? {},
                  action,
                );
                const checked = Boolean(permissions[resource]?.[action]);
                return (
                  <td key={action} className="px-3 py-2.5 text-center">
                    {exists ? (
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleAction(resource, action)}
                        aria-label={`${resource} ${action}`}
                        className="h-4 w-4 rounded accent-indigo-600 cursor-pointer"
                      />
                    ) : (
                      <span className="text-slate-300 dark:text-slate-700">
                        —
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
