'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck, ExternalLink, Inbox } from 'lucide-react';
import Link from 'next/link';
import { INotificationBellProps, INotificationItem } from './types';
// import { protectedRouteEnum } from '@/lib/enums';

// const DEFAULT_NOTIFICATIONS: INotificationItem[] = [
//   {
//     id: 'n-1',
//     title: 'Workspace invite accepted',
//     description: 'Adaeze joined as an editor.',
//     createdAt: '5m ago',
//     read: false,
//     href: protectedRouteEnum.MembersSettings,
//   },
//   {
//     id: 'n-2',
//     title: 'Q1 Architecture Spec updated',
//     description: 'New comments added in section 2.',
//     createdAt: '1h ago',
//     read: false,
//     href: protectedRouteEnum.Docs,
//   },
//   {
//     id: 'n-3',
//     title: 'Session security check passed',
//     description: 'HttpOnly token rotation is active.',
//     createdAt: 'Yesterday',
//     read: true,
//   },
// ];

export default function NotificationBell({
  items,
  onMarkAsRead,
  onMarkAllAsRead,
  onOpen,
  viewAllHref,
  align = 'right',
  size = 'md',
  title = 'Notifications',
}: INotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalItems, setInternalItems] = useState<INotificationItem[]>(
    () => items ?? [],
  );

  const containerRef = useRef<HTMLDivElement | null>(null);

  // sync internal state when parent provides controlled items
  useEffect(() => {
    if (items !== undefined) {
      setInternalItems(items);
    }
  }, [items]);

  const notifications = items ?? internalItems;

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  // close on outside click or escape
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (
        containerRef.current &&
        target &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      onOpen?.();
    }
  };

  const handleItemClick = (item: INotificationItem) => {
    if (!item.read) {
      if (onMarkAsRead) {
        onMarkAsRead(item.id);
      } else {
        setInternalItems((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
        );
      }
    }
    setIsOpen(false);
  };

  const handleMarkAll = () => {
    if (onMarkAllAsRead) {
      onMarkAllAsRead();
    } else {
      setInternalItems((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const buttonClasses =
    size === 'sm' ? 'w-9 h-9 rounded-xl' : 'w-10 h-10 rounded-xl';

  const popoverAlignment =
    align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right';

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={unreadCount > 0 ? `${title}, ${unreadCount} unread` : title}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title={title}
        className={`relative inline-flex items-center justify-center ${buttonClasses} text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0`}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span
            data-testid="notification-badge"
            className="min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-[10px] font-black leading-none flex items-center justify-center shadow-sm shadow-indigo-600/30 absolute -top-1 -right-1"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={title}
          className={`
            fixed sm:absolute z-[70]
            top-16 sm:top-full sm:mt-2
            left-3 right-3 sm:left-auto sm:right-auto ${popoverAlignment}
            w-auto sm:w-80 md:w-96
            bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden
          `}
        >
          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-slate-900 dark:text-white">
                {title}
              </h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-600/15 text-indigo-600 dark:text-indigo-300">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <div className="px-6 py-10 text-center space-y-2">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <Inbox size={18} />
                </div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  All caught up
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  No new workspace notifications.
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const rowContent = (
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        item.read
                          ? 'bg-transparent'
                          : 'bg-indigo-600 shadow-[0_0_0_3px_rgba(79,70,229,0.18)]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-xs leading-snug ${
                            item.read
                              ? 'font-semibold text-slate-700 dark:text-slate-300'
                              : 'font-black text-slate-900 dark:text-white'
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {item.createdAt}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                );

                if (item.href) {
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => handleItemClick(item)}
                      className={`block px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                        item.read ? '' : 'bg-indigo-50/40 dark:bg-indigo-950/20'
                      }`}
                    >
                      {rowContent}
                    </Link>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70 ${
                      item.read ? '' : 'bg-indigo-50/40 dark:bg-indigo-950/20'
                    }`}
                  >
                    {rowContent}
                  </button>
                );
              })
            )}
          </div>

          {viewAllHref && (
            <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80">
              <Link
                href={viewAllHref}
                onClick={() => setIsOpen(false)}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                View all notifications <ExternalLink size={12} />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
