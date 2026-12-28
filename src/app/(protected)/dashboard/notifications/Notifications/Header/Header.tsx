import { Bell, CheckCheck, Plus, RefreshCw } from 'lucide-react';
import { IHeaderProps } from './types';
import SocketStatusPill from '@/components/SocketStatusPill/SocketStatusPill';

export const Header = ({
  isLoading,
  isAdmin,
  meta,
  notifications,
  unreadCount,
  activeTab,
  refresh,
  isMutating,
  handleMarkAllRead,
  openCreateModal,
  isSocketConnected,
}: IHeaderProps) => {
  return (
    <header className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20 shrink-0">
          <Bell size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-black">Notifications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {meta?.total ?? notifications.length} total · {unreadCount} unread
          </p>
          {activeTab === 'inbox' && (
            <SocketStatusPill isConnected={isSocketConnected} />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={isLoading}
          className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:border-indigo-500/60 inline-flex items-center gap-2 transition-colors disabled:opacity-60"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>

        {activeTab === 'inbox' && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={isMutating || unreadCount === 0}
            className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold hover:border-indigo-500/60 inline-flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 inline-flex items-center gap-2 transition-all"
          >
            <Plus size={15} /> New Notification
          </button>
        )}
      </div>
    </header>
  );
};
