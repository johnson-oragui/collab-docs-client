import { Edit3, Plus, Send, Trash2 } from 'lucide-react';
import { IDraftsManagementProps } from './types';
import { NotificationStatusEnum } from '@/lib/enums';

export const DraftsManagement = ({
  drafts,

  openEditModal,
  openCreateModal,
  handleDeleteDraft,
  handlePublishDraft,
  isMutating,
}: IDraftsManagementProps) => {
  return (
    <div className="space-y-3">
      {drafts.length === 0 ? (
        <div className="py-14 text-center space-y-3">
          <p className="text-sm font-black">No drafts created yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Create a draft announcement or publish immediately to selected
            members.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <Plus size={14} /> Create Notification
          </button>
        </div>
      ) : (
        drafts.map((draft) => (
          <div
            key={draft.id}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-black truncate">
                  {draft.title}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    draft.status === 'PUBLISHED'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {draft.status}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {draft.type}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {draft.message}
              </p>
            </div>

            {draft.status === NotificationStatusEnum.DRAFT && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => openEditModal(draft)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/60 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Edit3 size={13} /> Edit
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => void handlePublishDraft(draft.id)}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Send size={13} /> Publish
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => void handleDeleteDraft(draft.id)}
                  className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-600 hover:text-white text-red-600 dark:text-red-400 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};
