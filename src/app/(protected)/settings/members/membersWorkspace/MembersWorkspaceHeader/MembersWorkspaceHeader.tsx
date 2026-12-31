import { MailPlus, Users } from 'lucide-react';
import { IMembersWorkspaceHeaderProps } from './types';

export const MembersWorkspaceHeader = ({
  setTab,
  tab,
  setInviteOpen,
}: IMembersWorkspaceHeaderProps) => {
  return (
    <header className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
          <Users size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-black">Invitations & Members</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage workspace invites, roles, and granular permissions
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setTab('invitations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'invitations'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
                : 'text-slate-500'
            }`}
          >
            Invitations
          </button>
          <button
            type="button"
            onClick={() => setTab('memberships')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'memberships'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
                : 'text-slate-500'
            }`}
          >
            Memberships
          </button>
        </div>

        {tab === 'invitations' && (
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <MailPlus size={15} /> Invite
          </button>
        )}
      </div>
    </header>
  );
};
