import Link from 'next/link';
import { ITopBrandHeadrControllsProps } from './types';
import Image from 'next/image';
import { protectedRouteEnum } from '@/lib/enums';
import { logo } from '@/public/index';
import { ROLE_BADGE_STYLES } from '../constants';
import { Menu, X } from 'lucide-react';
import NotificationBell from '@/components/NotificationBell/NotificationBell';
import SocketStatusPill from '@/components/SocketStatusPill/SocketStatusPill';

export const TopBrandHeadrControlls = ({
  effectiveOrgName,
  effectiveRole,
  isCollapsed,
  setIsCollapsed,
  setIsMobileOpen,
  notifications,
  onMarkAllAsRead,
  isSocketConnected,
  onMarkAsRead,
}: ITopBrandHeadrControllsProps) => {
  return (
    <>
      <div
        className={`flex items-center border-b border-slate-100 dark:border-slate-800 shrink-0 ${
          isCollapsed ? 'lg:justify-center lg:px-2 p-4' : 'justify-between p-5'
        }`}
      >
        <div
          className={`flex items-center gap-3 min-w-0 ${
            isCollapsed ? 'lg:hidden' : ''
          }`}
        >
          <Link
            href={protectedRouteEnum.Dashboard}
            className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20 shrink-0 overflow-hidden"
          >
            <Image
              alt="CollabDocs Logo"
              className="w-11 h-11 object-cover"
              src={logo}
              width={400}
              height={400}
            />
          </Link>
          <div className="min-w-0">
            <p className="text-sm font-black truncate">{effectiveOrgName}</p>
            <span
              className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold border capitalize ${
                ROLE_BADGE_STYLES[effectiveRole] ?? ROLE_BADGE_STYLES.ORG_MEMBER
              }`}
            >
              {effectiveRole}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div
            className={`hidden lg:inline-flex ${isCollapsed ? 'lg:hidden' : ''}`}
          >
            <NotificationBell
              size="sm"
              align="left"
              items={notifications}
              onMarkAsRead={onMarkAsRead}
              onMarkAllAsRead={onMarkAllAsRead}
              viewAllHref={protectedRouteEnum.Notification}
            />
          </div>

          <button
            type="button"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <Menu size={20} />
          </button>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {!isCollapsed && <SocketStatusPill isConnected={isSocketConnected} />}
    </>
  );
};
