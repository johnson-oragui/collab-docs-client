'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  Clock,
  CreditCard,
  FileText,
  Shield,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  protectedRouteEnum,
  proxyRouteEnum,
  unProtectedRouteEnum,
} from '@/lib/enums';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearSession } from '@/store/slices/authSlice';
import { usePreventBGScrolling } from '@/hooks/usePreventBGScrolling';
import { IDashboardSidebarProps, TOrgRole } from './types';
import { setLoadingState } from '@/store/slices/loadingStateSlice';
import { TopBrandHeadrControlls } from './TopBrandHeadrControlls/TopBrandHeadrControlls';
import { MiddleArea } from './MiddleArea/MiddleArea';
import { UserProfileLogout } from './UserProfileLogout/UserProfileLogout';
import { Header } from './Header/Header';
import { useMembershipNotifications } from '@/hooks/useMembershipNotifications';
import { useNotificationsSocket } from '@/hooks/useNotificationsSocket';
import { disconnectNotificationsSocket } from '@/lib/socket/notifications-socket';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';

export default function DashboardSidebar({
  children,
  orgName = 'CollabDocs',
  role = 'ORG_MEMBER',
  seatUsage = { used: 12, limit: 25 },
  onInviteMember,
  resetSetSignoutUser,
  signoutUser,
}: IDashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { organisationName, organisationRole, user, membershipId } =
    useAppSelector((state) => state.auth);
  // console.log('membershipId: ', membershipId);
  const {
    items: notifications,
    markAsReadLocal,
    markAllAsReadLocal,
    refresh,
  } = useMembershipNotifications({ limit: 20, page: 1 }, membershipId);

  const { isConnected } = useNotificationsSocket({
    userId: user?.id,
    membershipId,
    enabled: pathname !== protectedRouteEnum.Notification && Boolean(user?.id),
    onRefresh: refresh,
  });

  const effectiveOrgName = organisationName || orgName;
  const effectiveRole = (organisationRole as TOrgRole) || role;
  const isOwnerOrAdmin =
    effectiveRole === 'ORG_ADMIN' ||
    effectiveRole === 'ORG_SUB_ADMIN' ||
    effectiveRole === 'SUPER_ADMIN';

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (isMobileOpen) {
      setIsMobileOpen(false);
    }
  }

  const logoutAbortRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    const handlePageHide = () => {
      if (logoutAbortRef.current && !logoutAbortRef.current.signal.aborted) {
        logoutAbortRef.current.abort();
      }
    };

    window.addEventListener('pagehide', handlePageHide);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      if (logoutAbortRef.current && !logoutAbortRef.current.signal.aborted) {
        logoutAbortRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    dispatch(
      setLoadingState({
        isOpen: isLoggingOut,
        message: 'Signing you out...',
        subText: 'Please wait while we end your session safely.',
      }),
    );
  }, [isLoggingOut, dispatch]);

  // prevent background scrolling when mobile drawer is open OR while logging out
  usePreventBGScrolling(isMobileOpen || isLoggingOut);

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

  const userInitial = (
    user?.firstName?.[0] ||
    user?.email?.[0] ||
    'U'
  ).toUpperCase();

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;

    if (logoutAbortRef.current && !logoutAbortRef.current.signal.aborted) {
      logoutAbortRef.current.abort();
    }

    const controller = new AbortController();
    logoutAbortRef.current = controller;

    setIsMobileOpen(false);
    setIsLoggingOut(true);

    try {
      const res = await authorizedFetch(proxyRouteEnum.Logout, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        credentials: 'include',
      });

      if (!res.ok && res.status !== 401) {
        let errMsg = 'Failed to log out. Please try again.';
        try {
          const data = (await res.json()) as { message?: string };
          if (data?.message) errMsg = data.message;
        } catch {
          // ignore non-json body
        }
        throw new Error(errMsg);
      }

      if (!isMountedRef.current || controller.signal.aborted) return;

      disconnectNotificationsSocket();

      dispatch(clearSession());
      toast.success('Signed out successfully.');
      router.push(unProtectedRouteEnum.Signin);
      router.refresh();
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }

      const message =
        error instanceof Error ? error.message : 'Unable to sign out.';
      toast.error(message);
      setIsLoggingOut(false);
    } finally {
      if (logoutAbortRef.current === controller) {
        logoutAbortRef.current = null;
      }
      setIsLoggingOut(false);
      resetSetSignoutUser?.();
    }
  }, []);

  useEffect(() => {
    if (!signoutUser) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    handleLogout();
  }, [signoutUser, handleLogout]);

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
        <TopBrandHeadrControlls
          effectiveOrgName={effectiveOrgName}
          effectiveRole={effectiveRole}
          isCollapsed={isCollapsed}
          setIsCollapsed={setIsCollapsed}
          setIsMobileOpen={setIsMobileOpen}
          notifications={notifications}

          onMarkAllAsRead={markAllAsReadLocal}
          onMarkAsRead={markAsReadLocal}
          isSocketConnected={isConnected}
        />

        <MiddleArea
          isCollapsed={isCollapsed}
          isOwnerOrAdmin={isOwnerOrAdmin}
          isRouteActive={isRouteActive}
          navItems={navItems}
          seatPct={seatPct}
          seatUsage={seatUsage}
          onInviteMember={onInviteMember}
        />

        <UserProfileLogout
          handleLogout={handleLogout}
          isCollapsed={isCollapsed}
          isLoggingOut={isLoggingOut}
          user={user}
          userInitial={userInitial}

          onMarkAllAsRead={markAllAsReadLocal}
          onMarkAsRead={markAsReadLocal}
          isSocketConnected={isConnected}
        />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          effectiveOrgName={effectiveOrgName}
          effectiveRole={effectiveRole}
          setIsMobileOpen={setIsMobileOpen}
          notifications={notifications}

          onMarkAllAsRead={markAllAsReadLocal}
          onMarkAsRead={markAsReadLocal}
          isSocketConnected={isConnected}
        />

        <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
