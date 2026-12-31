import { Ban, RefreshCw, Send } from 'lucide-react';
import { ROLES } from '../../helpers';
import { TInvitationStatus } from '../../types';
import { IInvitationTabProps } from './types';
import PaginationControls from '@/app/(protected)/dashboard/notifications/Notifications/PaginationControls/PaginationControls';

export const InvitationTab = ({
  fetchInvitations,
  filters,
  handleInvitationAction,
  invitations,
  isLoadingInv,
  isMutating,
  setFilters,
  invMeta,
}: IInvitationTabProps) => {
  return (
    <section className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          value={filters.email ?? ''}
          onChange={(e) =>
            setFilters((p) => ({ ...p, email: e.target.value, page: 1 }))
          }
          placeholder="Filter by email"
          className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2 text-xs outline-none"
        />
        <select
          value={filters.status ?? ''}
          onChange={(e) =>
            setFilters((p) => ({
              ...p,
              status: e.target.value as TInvitationStatus | '',
              page: 1,
            }))
          }
          className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2 text-xs outline-none"
        >
          <option value="">All statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="ACCEPTED">ACCEPTED</option>
          <option value="REVOKED">REVOKED</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>
        <select
          value={filters.role ?? ''}
          onChange={(e) =>
            setFilters((p) => ({ ...p, role: e.target.value, page: 1 }))
          }
          className="bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2 text-xs outline-none"
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <select
            value={filters.expired ?? ''}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                expired: e.target.value as '' | 'true' | 'false',
                page: 1,
              }))
            }
            className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2 text-xs outline-none"
          >
            <option value="">Expiry: Any</option>
            <option value="true">Expired</option>
            <option value="false">Not expired</option>
          </select>
          <button
            type="button"
            onClick={() => void fetchInvitations(filters)}
            disabled={isLoadingInv}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold"
          >
            <RefreshCw
              size={14}
              className={isLoadingInv ? 'animate-spin' : ''}
            />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
            <tr>
              <th className="py-3 px-2">Member</th>
              <th className="py-3 px-2">Role</th>
              <th className="py-3 px-2">Mode</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {invitations.map((inv) => (
              <tr key={inv.id}>
                <td className="py-3 px-2">
                  <p className="font-bold">
                    {[inv.firstName, inv.lastName].filter(Boolean).join(' ') ||
                      inv.email}
                  </p>
                  <p className="text-slate-500">{inv.email}</p>
                </td>
                <td className="py-3 px-2 font-mono">{inv.role?.name ?? '—'}</td>
                <td className="py-3 px-2">{inv.permissionMode}</td>
                <td className="py-3 px-2 font-bold">{inv.status}</td>
                <td className="py-3 px-2 text-right space-x-1.5">
                  {inv.status === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void handleInvitationAction(inv.id, 'resend')
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold inline-flex items-center gap-1"
                      >
                        <Send size={12} /> Resend
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void handleInvitationAction(inv.id, 'revoke')
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-red-500/10 text-red-600 font-bold inline-flex items-center gap-1"
                      >
                        <Ban size={12} /> Revoke
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PaginationControls
        meta={invMeta}
        page={filters.page ?? 1}
        limit={filters.limit ?? 10}
        disabled={isLoadingInv || isMutating}
        onPageChange={(nextPage) => {
          const next = { ...filters, page: nextPage };
          setFilters(next);
          void fetchInvitations(next);
        }}
      />
    </section>
  );
};
