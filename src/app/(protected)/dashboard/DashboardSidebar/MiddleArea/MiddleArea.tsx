import Link from 'next/link';
import { IMiddleAreaProps } from './types';
import { Sparkles, UserPlus } from 'lucide-react';

export const MiddleArea = ({
  isRouteActive,
  navItems,
  isCollapsed,
  isOwnerOrAdmin,
  seatUsage,
  onInviteMember,
  seatPct,
}: IMiddleAreaProps) => {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 space-y-6 flex flex-col justify-between">
      <nav className="space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={isCollapsed ? item.label : undefined}
              className={`flex items-center rounded-2xl text-sm font-bold transition-all ${
                isCollapsed
                  ? 'lg:justify-center lg:px-0 px-4 py-3 gap-3'
                  : 'px-4 py-3 gap-3'
              } ${
                active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon size={18} className="shrink-0" />
              <span className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className={isCollapsed ? 'lg:hidden' : ''}>
        {isOwnerOrAdmin ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-500 dark:text-slate-400">
                Seat Utilization
              </span>
              <span>
                {seatUsage.used}/{seatUsage.limit}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{ width: `${seatPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={onInviteMember}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
            >
              <UserPlus size={15} /> Invite Member
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <Sparkles size={14} /> Member Workspace
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Need extra seats, SSO, or billing changes? Ask an organization
              owner or admin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
