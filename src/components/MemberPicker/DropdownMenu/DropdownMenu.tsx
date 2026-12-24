import { Check, Loader2, Search } from 'lucide-react';
import { IDropdownMenuProps } from './types';

export const DropdownMenu = ({
  search,
  isLoading,
  setSearch,
  selectAllFiltered,
  selectedIds,
  filteredMemberships,
  clearAll,
  getMemberDisplayName,
  error,
  toggleId,
  refresh,
}: IDropdownMenuProps) => {
  return (
    <div className="absolute z-[95] left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
      <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 space-y-2">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or role..."
            className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs outline-none border border-transparent focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={selectAllFiltered}
            className="text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Select filtered ({filteredMemberships.length})
          </button>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-slate-500 hover:text-red-500"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 size={16} className="animate-spin text-indigo-600" />
            Loading members...
          </div>
        ) : error ? (
          <div className="p-4 text-center space-y-2">
            <p className="text-xs text-red-500">{error}</p>
            <button
              type="button"
              onClick={() => void refresh(search)}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : filteredMemberships.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No matching members found.
          </div>
        ) : (
          filteredMemberships.map((member) => {
            const isSelected = selectedIds.includes(member.id);
            const displayName = getMemberDisplayName(member);

            return (
              <button
                key={member.id}
                type="button"
                onClick={() => toggleId(member.id)}
                className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                  isSelected ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold truncate">{displayName}</p>
                    {member.role?.name && (
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 shrink-0">
                        {member.role.name}
                      </span>
                    )}
                  </div>
                  {member.user?.email && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {member.user.email}
                    </p>
                  )}
                </div>

                <span
                  className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {isSelected && <Check size={13} />}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
