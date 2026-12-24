import { Menu } from 'lucide-react';
import { ROLE_BADGE_STYLES } from '../constants';
import { IHeaderProps } from './types';
import NotificationBell from '@/components/NotificationBell/NotificationBell';
import SocketStatusPill from '@/components/SocketStatusPill/SocketStatusPill';
import { protectedRouteEnum } from '@/lib/enums';

export const Header = ({
  effectiveOrgName,
  effectiveRole,
  setIsMobileOpen,
  notifications,
  onMarkAllAsRead,
  onMarkAsRead,
  isSocketConnected,
}: IHeaderProps) => {
  return (
    <header className="lg:hidden sticky top-0 z-30 h-16 px-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={() => setIsMobileOpen(true)}
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500/60 transition-colors shrink-0"
        >
          <Menu size={20} />
        </button>
        <span className="text-sm font-black truncate">{effectiveOrgName}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <NotificationBell
          size="sm"
          align="right"
          items={notifications}
          onMarkAsRead={onMarkAsRead}
          onMarkAllAsRead={onMarkAllAsRead}
          viewAllHref={protectedRouteEnum.Notification}
        />
        <SocketStatusPill isConnected={isSocketConnected} />

        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize shrink-0 ${
            ROLE_BADGE_STYLES[effectiveRole] ?? ROLE_BADGE_STYLES.ORG_MEMBER
          }`}
        >
          {effectiveRole}
        </span>
      </div>
    </header>
  );
};
