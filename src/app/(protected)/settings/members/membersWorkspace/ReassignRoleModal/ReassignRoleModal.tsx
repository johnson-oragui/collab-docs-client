import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';
import PermissionsMatrixEditor from '../../PermissionsMatrixEditor/PermissionsMatrixEditor';
import { TPermissionMode } from '../../types';
import { PERMISSION_MODES, ROLES } from '../../helpers';
import { IReassignRoleModalProps } from './types';

export const ReassignRoleModal = ({
  handleReassignSubmit,
  isMutating,
  reassignModal,
  setReassignModal,
}: IReassignRoleModalProps) => {
  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/60 flex items-center justify-center p-4">
      <form
        onSubmit={handleReassignSubmit}
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-[2rem] p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-lg font-black">
          Reassign Role — {reassignModal.memberLabel}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={reassignModal.role}
            onChange={(e) => {
              const nextRole = e.target.value as TOrgRole;
              setReassignModal((prev) =>
                prev
                  ? {
                      ...prev,
                      role: nextRole,
                      permissionMode:
                        nextRole === 'ORG_ADMIN'
                          ? 'DEFAULT'
                          : prev.permissionMode,
                      permissions:
                        nextRole === 'ORG_ADMIN' ? {} : prev.permissions,
                    }
                  : null,
              );
            }}
            className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {reassignModal.role !== 'ORG_ADMIN' && (
            <select
              value={reassignModal.permissionMode}
              onChange={(e) => {
                const nextMode = e.target.value as TPermissionMode;
                setReassignModal((prev) =>
                  prev
                    ? {
                        ...prev,
                        permissionMode: nextMode,
                        permissions:
                          nextMode === 'CUSTOM' ? prev.permissions : {},
                      }
                    : null,
                );
              }}
              className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
            >
              {PERMISSION_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}
        </div>

        {reassignModal.role !== 'ORG_ADMIN' &&
          reassignModal.permissionMode === 'CUSTOM' && (
            <PermissionsMatrixEditor
              permissions={reassignModal.permissions}
              onChange={(next) =>
                setReassignModal((prev) =>
                  prev ? { ...prev, permissions: next } : null,
                )
              }
              disabled={isMutating}
            />
          )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setReassignModal(null)}
            className="px-4 py-2 rounded-xl border text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isMutating}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            Save Role
          </button>
        </div>
      </form>
    </div>
  );
};
