import { CheckSquare, Inbox, Loader2, Square } from 'lucide-react';
import { IInboxFeedProps } from './types';

export const InboxFeed = ({
  handleUpdateReadState,
  isMutating,
  selectedIds,
  isLoading,
  notifications,
  toggleSelect,
  toggleSelectAll,
}: IInboxFeedProps) => {
  return (
    <div className="space-y-2">
      {notifications.length > 0 && (
        <div className="flex items-center gap-2 px-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-600"
          >
            {selectedIds.length === notifications.length ? (
              <CheckSquare size={16} className="text-indigo-600" />
            ) : (
              <Square size={16} />
            )}
            Select all
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 size={24} className="animate-spin text-indigo-600" />
          <p className="text-xs font-bold">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="py-16 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <Inbox size={20} />
          </div>
          <p className="text-sm font-black">All caught up</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No notifications match this view.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`py-4 px-3 rounded-2xl flex items-start gap-3 transition-colors ${
                  item.read ? '' : 'bg-indigo-50/40 dark:bg-indigo-950/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  aria-label={`Select notification ${item.title}`}
                  className="mt-0.5 text-slate-400 hover:text-indigo-600 shrink-0"
                >
                  {isSelected ? (
                    <CheckSquare size={18} className="text-indigo-600" />
                  ) : (
                    <Square size={18} />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!item.read && (
                        <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      )}
                      <p
                        className={`text-sm truncate ${
                          item.read ? 'font-semibold' : 'font-black'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {item.createdAt}
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() =>
                    void handleUpdateReadState([item.id], !item.read)
                  }
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-[11px] font-bold transition-all shrink-0 disabled:opacity-60"
                >
                  {item.read ? 'Mark unread' : 'Mark read'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
