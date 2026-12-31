import { Ban, RotateCcw, Shield, Trash2, UserCog } from 'lucide-react';
import { IMembersTabProps } from './types';
import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';

export const MembersTab = ({
  isLoadingMembers,
  memberEmailSearch,
  memberships,
  openPermissionsModal,
  setLifecycleModal,
  setMemberEmailSearch,
  setReason,
  setReassignModal,
  setSuspendedTill,
  currentMemberId,
}: IMembersTabProps) => {
  return (
    <section className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
      <div className="flex items-center gap-3">
        <input
          value={memberEmailSearch}
          onChange={(e) => setMemberEmailSearch(e.target.value)}
          placeholder="Search members by email "
          className="w-full max-w-md bg-slate-50 dark:bg-slate-800 rounded-xl px-3.5 py-2 text-xs outline-none"
        />
      </div>

      {isLoadingMembers ? (
        <p className="py-10 text-center text-xs text-slate-500">
          Loading memberships...
        </p>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {memberships.map((m) => {
            const label =
              [m.user?.firstName, m.user?.lastName].filter(Boolean).join(' ') ||
              m.user?.email ||
              m.id;

            const isCurrentUser = m.id === currentMemberId;
            return (
              <div
                key={m.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold">
                    {label} {isCurrentUser ? '(You)' : ''}
                  </p>
                  <p className="text-xs text-slate-500">
                    {m.user?.email} · {m.role?.name ?? 'Member'} ·{' '}
                    <span className="font-semibold">{m.status}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => void openPermissionsModal(m.id, label)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Shield size={13} /> Permissions
                  </button>
                  {!isCurrentUser && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setReassignModal({
                            membershipId: m.id,
                            memberLabel: label,
                            role:
                              (m.role?.name as TOrgRole) ??
                              ('ORG_MEMBER' as TOrgRole),
                            permissionMode: 'DEFAULT',
                            permissions: {},
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <UserCog size={13} /> Reassign
                      </button>

                      {m.status === 'SUSPENDED' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setReason('');
                            setLifecycleModal({
                              action: 'unsuspend',
                              membershipId: m.id,
                              memberLabel: label,
                            });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <RotateCcw size={13} /> Unsuspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReason('');
                            setSuspendedTill('');
                            setLifecycleModal({
                              action: 'suspend',
                              membershipId: m.id,
                              memberLabel: label,
                            });
                          }}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-600 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Ban size={13} /> Suspend
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReason('');
                          setLifecycleModal({
                            action: 'remove',
                            membershipId: m.id,
                            memberLabel: label,
                          });
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-500/10 text-red-600 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
