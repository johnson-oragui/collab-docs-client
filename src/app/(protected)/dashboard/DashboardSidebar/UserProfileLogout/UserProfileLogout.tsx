import { Loader2, LogOut } from 'lucide-react';
import { IUserProfileLogoutProps } from './types';
import NotificationBell from '@/components/NotificationBell/NotificationBell';
import { protectedRouteEnum } from '@/lib/enums';

export const UserProfileLogout = ({
  isCollapsed,
  user,
  userInitial,
  handleLogout,
  isLoggingOut,
  // isSocketConnected,
}: IUserProfileLogoutProps) => {
  return (
    <div
      className={`border-t border-slate-100 dark:border-slate-800 p-4 shrink-0 space-y-2 ${
        isCollapsed ? 'lg:flex lg:flex-col lg:items-center lg:px-2' : ''
      }`}
    >
      {isCollapsed && (
        <div className="hidden lg:inline-flex">
          <NotificationBell
            size="md"
            align="left"
            items={[]}
            onMarkAsRead={() => {}}
            onMarkAllAsRead={() => {}}
            viewAllHref={protectedRouteEnum.Notification}
          />
          {/* {!isCollapsed && <SocketStatusPill isConnected={isSocketConnected} />} */}
        </div>
      )}

      <div
        title={user?.email ?? undefined}
        className={`flex items-center gap-3 min-w-0 ${
          isCollapsed ? 'lg:justify-center' : 'px-1'
        }`}
      >
        <div className="w-9 h-9 rounded-xl bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 font-black text-xs flex items-center justify-center shrink-0">
          {userInitial}
        </div>
        <div className={`min-w-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
          {(user?.firstName || user?.lastName) && (
            <p className="text-xs font-bold truncate">
              {[user.firstName, user.lastName].filter(Boolean).join(' ')}
            </p>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {user?.email ?? 'Signed in'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        title={isCollapsed ? 'Log out' : undefined}
        className={`w-full flex items-center rounded-2xl text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60 disabled:cursor-not-allowed transition-all ${
          isCollapsed
            ? 'lg:justify-center lg:w-10 lg:h-10 lg:p-0 px-4 py-2.5 gap-3'
            : 'px-4 py-2.5 gap-3'
        }`}
      >
        {isLoggingOut ? (
          <Loader2 size={18} className="animate-spin shrink-0" />
        ) : (
          <LogOut size={18} className="shrink-0" />
        )}
        <span className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>
          Log out
        </span>
      </button>
    </div>
  );
};
