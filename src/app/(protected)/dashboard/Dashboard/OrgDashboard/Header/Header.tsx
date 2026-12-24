import { Plus, UserPlus } from 'lucide-react';
import { IHeaderProps } from './types';

export const Header = ({
  userName,
  isOwnerOrAdmin,
  onCreateDoc,
  onInviteMember,
}: IHeaderProps) => {
  return (
    <header className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black">
          Welcome back, {userName}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {isOwnerOrAdmin
            ? 'Monitor workspace adoption, team access, and active documents.'
            : 'Pick up where you left off on shared documents and assigned reviews.'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {isOwnerOrAdmin && (
          <button
            type="button"
            onClick={onInviteMember}
            className="px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-800 text-sm font-bold hover:border-indigo-500/60 transition-all inline-flex items-center gap-2"
          >
            <UserPlus size={16} /> Invite
          </button>
        )}
        <button
          type="button"
          onClick={onCreateDoc}
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all inline-flex items-center gap-2"
        >
          <Plus size={16} /> New Document
        </button>
      </div>
    </header>
  );
};
