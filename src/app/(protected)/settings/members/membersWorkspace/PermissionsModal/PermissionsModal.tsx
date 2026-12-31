import { X } from 'lucide-react';
import PermissionsMatrixEditor from '../../PermissionsMatrixEditor/PermissionsMatrixEditor';
import { IPermissionsModalProps } from './types';

export const PermissionsModal = ({
  isMutating,
  permModal,
  setPermModal,
  handleSavePermissions,
}: IPermissionsModalProps) => {
  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/60 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2rem] p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">
            Permissions — {permModal.memberLabel}
          </h2>
          <button type="button" onClick={() => setPermModal(null)}>
            <X size={18} />
          </button>
        </div>
        <PermissionsMatrixEditor
          permissions={permModal.permissions}
          onChange={(next) =>
            setPermModal((prev) =>
              prev ? { ...prev, permissions: next } : null,
            )
          }
          disabled={isMutating}
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setPermModal(null)}
            className="px-4 py-2 rounded-xl border text-xs font-bold"
          >
            Close
          </button>
          <button
            type="button"
            disabled={isMutating}
            onClick={() => void handleSavePermissions()}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            {permModal.exists ? 'Update Permissions' : 'Create Permissions'}
          </button>
        </div>
      </div>
    </div>
  );
};
