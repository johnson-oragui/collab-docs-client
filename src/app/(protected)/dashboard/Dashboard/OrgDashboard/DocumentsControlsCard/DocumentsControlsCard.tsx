import { ArrowUpRight, CheckCircle2, Search, Shield } from 'lucide-react';
import Link from 'next/link';
import { IDocumentsControlsCardProps } from './types';

export const DocumentsControlsCard = ({
  setActiveTab,
  activeTab,
  isOwnerOrAdmin,
  setQuery,
  filteredDocs,
  query,
}: IDocumentsControlsCardProps) => {
  return (
    <section className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'all'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
                : 'text-slate-500'
            }`}
          >
            All Docs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mine')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'mine'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
                : 'text-slate-500'
            }`}
          >
            Assigned to Me
          </button>
          {isOwnerOrAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('governance')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'governance'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow'
                  : 'text-slate-500'
              }`}
            >
              Governance
            </button>
          )}
        </div>

        <div className="relative w-full md:w-72">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl py-2.5 pl-10 pr-4 text-sm outline-none"
          />
        </div>
      </div>

      {activeTab === 'governance' && isOwnerOrAdmin ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Member Invite Policy</span>
              <CheckCircle2 size={16} className="text-emerald-500" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Only owners and admins can send workspace invitations or promote
              roles.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">
                Session & Cookie Security
              </span>
              <Shield size={16} className="text-indigo-500" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              HttpOnly rotation and audit logging active for this organization.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="py-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{doc.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {doc.status} · {doc.editorsCount} active editors · Updated{' '}
                  {doc.updatedAt}
                </p>
              </div>
              <Link
                href={`/dashboard/docs/${doc.id}`}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition-all shrink-0"
              >
                Open <ArrowUpRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
