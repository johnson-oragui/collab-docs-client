import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';
import { X } from 'lucide-react';
import { TPermissionMode } from '../../types';
import PermissionsMatrixEditor from '../../PermissionsMatrixEditor/PermissionsMatrixEditor';
import { IInviteModalProps } from './types';
import { PERMISSION_MODES, ROLES } from '../../helpers';

export const InviteModal = ({
  handleCreateInvitation,
  inviteFirstName,
  inviteLastName,
  isMutating,
  setInviteFirstName,
  setInviteLastName,
  setInviteOpen,
  showInvitePermissions,
  inviteEmail,
  invitePermMode,
  inviteRole,
  setInviteEmail,
  setInvitePermMode,
  invitePermissions,
  setInvitePermissions,
  setInviteRole,
}: IInviteModalProps) => {
  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/60 flex items-center justify-center p-4">
      <form
        onSubmit={handleCreateInvitation}
        className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-[2rem] p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">Invite Member</h2>
          <button type="button" onClick={() => setInviteOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={inviteFirstName}
            onChange={(e) => setInviteFirstName(e.target.value)}
            placeholder="First name"
            className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
          />
          <input
            required
            value={inviteLastName}
            onChange={(e) => setInviteLastName(e.target.value)}
            placeholder="Last name"
            className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
          />
        </div>

        <input
          required
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="Email address"
          className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={inviteRole}
            onChange={(e) => {
              const nextRole = e.target.value as TOrgRole;
              setInviteRole(nextRole);
              if (nextRole === 'ORG_ADMIN') {
                setInvitePermMode('DEFAULT');
                setInvitePermissions({});
              }
            }}
            className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {inviteRole !== 'ORG_ADMIN' && (
            <select
              value={invitePermMode}
              onChange={(e) => {
                const nextMode = e.target.value as TPermissionMode;
                setInvitePermMode(nextMode);
                if (nextMode !== 'CUSTOM') setInvitePermissions({});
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

        {showInvitePermissions && (
          <PermissionsMatrixEditor
            permissions={invitePermissions}
            onChange={setInvitePermissions}
            disabled={isMutating}
          />
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setInviteOpen(false)}
            className="px-4 py-2 rounded-xl border text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isMutating}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            Send Invitation
          </button>
        </div>
      </form>
    </div>
  );
};
