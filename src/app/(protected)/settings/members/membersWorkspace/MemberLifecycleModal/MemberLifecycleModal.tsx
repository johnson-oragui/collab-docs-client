import { IMemberLifecycleModalProps } from './types';

export const MemberLifecycleModal = ({
  handleLifecycleSubmit,
  lifecycleModal,
  reason,
  setReason,
  setSuspendedTill,
  suspendedTill,
  isMutating,
  setLifecycleModal,
}: IMemberLifecycleModalProps) => {
  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/60 flex items-center justify-center p-4">
      <form
        onSubmit={handleLifecycleSubmit}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2rem] p-6 space-y-4 shadow-2xl"
      >
        <h2 className="text-lg font-black capitalize">
          {lifecycleModal.action} — {lifecycleModal.memberLabel}
        </h2>
        {lifecycleModal.action === 'suspend' && (
          <input
            required
            type="datetime-local"
            value={suspendedTill}
            onChange={(e) => setSuspendedTill(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
          />
        )}
        <textarea
          required
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for this membership action"
          className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-xs"
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setLifecycleModal(null)}
            className="px-4 py-2 rounded-xl border text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isMutating}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold capitalize"
          >
            Confirm {lifecycleModal.action}
          </button>
        </div>
      </form>
    </div>
  );
};
