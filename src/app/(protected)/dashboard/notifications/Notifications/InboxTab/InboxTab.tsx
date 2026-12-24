import { IInboxTabProps } from './types';

export const InboxTab = ({
  setActiveTab,
  activeTab,
  isAdmin,
  drafts,
  handleToggleUnreadOnly,
  unreadOnly,
  isMutating,
  handleUpdateReadState,
  selectedIds,
}: IInboxTabProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('inbox')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'inbox'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
              : 'text-slate-500'
          }`}
        >
          Inbox
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setActiveTab('manage')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'manage'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
                : 'text-slate-500'
            }`}
          >
            Manage & Drafts ({drafts.length})
          </button>
        )}
      </div>

      {activeTab === 'inbox' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleToggleUnreadOnly(!unreadOnly)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              unreadOnly
                ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/40'
                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {unreadOnly ? 'Showing unread only' : 'Unread only'}
          </button>

          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => void handleUpdateReadState(selectedIds, true)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all disabled:opacity-60"
              >
                Mark {selectedIds.length} read
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => void handleUpdateReadState(selectedIds, false)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold transition-all disabled:opacity-60"
              >
                Mark unread
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
