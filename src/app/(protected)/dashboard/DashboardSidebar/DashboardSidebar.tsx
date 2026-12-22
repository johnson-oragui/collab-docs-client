'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  Clock,
  CreditCard,
  FileText,
  Menu,
  Shield,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { IDashboardSidebarProps } from './types';
import { ROLE_BADGE_STYLES } from './constants';
import { usepreventBGScrolling } from '@/hooks/usePreventBGScrolling';
import Image from 'next/image';
import { logo } from '@/public/index';
import { protectedRouteEnum } from '@/lib/enums';
import { useAppSelector } from '@/store/hooks';

export default function DashboardSidebar({
  children,
  orgName = 'CollabDocs',
  role = 'ORG_MEMBER',
  seatUsage = { used: 12, limit: 25 },
  onInviteMember,
}: IDashboardSidebarProps) {
  const { organisationId, organisationName, organisationRole, user } =
    useAppSelector((state) => state.auth);
  const pathname = usePathname();
  const isOwnerOrAdmin = role === 'ORG_ADMIN' || role === 'ORG_SUB_ADMIN';

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // close mobile drawer when route changes
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // prevent background scrolling when mobile drawer is open
  usepreventBGScrolling(isMobileOpen);

  const navItems = useMemo(() => {
    const base = [
      { label: 'Overview', href: protectedRouteEnum.Dashboard, icon: FileText },
      { label: 'Documents', href: protectedRouteEnum.Docs, icon: Clock },
    ];
    if (isOwnerOrAdmin) {
      return [
        ...base,
        {
          label: 'Team & Invites',
          href: protectedRouteEnum.MembersSettings,
          icon: Users,
        },
        {
          label: 'Permissions',
          href: protectedRouteEnum.RolesPermissions,
          icon: Shield,
        },
        {
          label: 'Billing & Seats',
          href: protectedRouteEnum.SettingsBillings,
          icon: CreditCard,
        },
      ];
    }
    return [
      ...base,
      {
        label: 'Workspace Info',
        href: protectedRouteEnum.WorkSpace,
        icon: Building2,
      },
    ];
  }, [isOwnerOrAdmin]);

  const isRouteActive = (href: string) => {
    if (href === protectedRouteEnum.Dashboard)
      return pathname === protectedRouteEnum.Dashboard;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const seatPct = Math.min(
    100,
    (seatUsage.used / Math.max(1, seatUsage.limit)) * 100,
  );

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex">
      {isMobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        aria-label="Workspace Navigation"
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-xl
          transition-all duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:z-30 lg:translate-x-0 lg:shrink-0
          ${isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72'}
          ${isCollapsed ? 'lg:w-20' : 'lg:w-72'}
        `}
      >
        <div
          className={`flex items-center border-b border-slate-100 dark:border-slate-800 shrink-0 ${
            isCollapsed
              ? 'lg:justify-center lg:px-2 p-4'
              : 'justify-between p-5'
          }`}
        >
          <div
            className={`flex items-center gap-3 min-w-0 ${
              isCollapsed ? 'lg:hidden' : ''
            }`}
          >
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20 shrink-0">
              <Image
                alt="CollabDocs Logo"
                className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20 shrink-0"
                src={logo}
                width={400}
                height={400}
                onClick={() =>
                  (window.location.href = protectedRouteEnum.Dashboard)
                }
              ></Image>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black truncate">{orgName}</p>
              <span
                className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[11px] font-bold border capitalize ${ROLE_BADGE_STYLES[role]}`}
              >
                {role}
              </span>
            </div>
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
                  <span
                    className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}
                  >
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
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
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
            <span className="text-sm font-black truncate">{orgName}</span>
          </div>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize shrink-0 ${ROLE_BADGE_STYLES[role]}`}
          >
            {role}
          </span>
        </header>

        <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
