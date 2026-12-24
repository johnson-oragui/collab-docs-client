'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  fetchMembershipNotifications,
  IGetNotificationsQueryInput,
  IGQLMembershipNotification,
  IGQLPaginationMeta,
} from '@/lib/graphql/notifications';
import { INotificationItem } from '@/components/NotificationBell/types';
import { formatRelativeTime } from '@/lib/util/formatRelativeTime';
import { useAppSelector } from '@/store/hooks';

export function mapMembershipNotification(
  item: IGQLMembershipNotification,
): INotificationItem {
  const isRead = Boolean(item.isRead ?? item.readAt);
  return {
    id: item.id,
    title: item.title || 'Workspace notification',
    description: item.message ?? undefined,
    createdAt: formatRelativeTime(item.publishedAt),
    read: isRead,
  };
}

export function useMembershipNotifications(
  queryInput: IGetNotificationsQueryInput = {},
  membershipIdOption: string | null,
) {
  const { membershipId: stateMembershipId } = useAppSelector(
    (state) => state.auth,
  );

  const [items, setItems] = useState<INotificationItem[]>([]);
  const [meta, setMeta] = useState<IGQLPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  const load = useCallback(async () => {
    if (abortRef.current && !abortRef.current.signal.aborted) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchMembershipNotifications(
        queryInput,
        controller.signal,
      );
      if (!isMountedRef.current || controller.signal.aborted) return;

      setItems(result.data.map(mapMembershipNotification));
      setMeta(result.meta);
    } catch (err) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return;
      }

      const msg =
        err instanceof Error ? err.message : 'Failed to load notifications.';
      setError(msg);
      toast.error(msg);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [
    queryInput.limit,
    queryInput.membershipId,
    queryInput.page,
    queryInput.type,
    queryInput.unreadOnly,
  ]);

  useEffect(() => {
    isMountedRef.current = true;
    void load();

    return () => {
      isMountedRef.current = false;
      if (abortRef.current && !abortRef.current.signal.aborted) {
        abortRef.current.abort();
      }
    };
  }, [load]);

  const markAsReadLocal = useCallback(async (notificationId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/v1/organisation-notifications/${encodeURIComponent(notificationId)}/members`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            read: true,
            // notificationIds: [],
          }),
        },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to update read status.');
      }

      toast.success(data?.message || `Marked 1 notification as read.`);
      setItems((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to update status.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAllAsReadLocal = useCallback(async () => {
    const membershipId = membershipIdOption ?? stateMembershipId;
    if (!membershipId) {
      toast.error('No active membership ID found for mark-all-read.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/v1/organisation-notifications/memberships/${membershipId}/read-all`,
        { method: 'PATCH' },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to mark all as read.');
      }

      toast.success(data?.message || 'All notifications marked as read.');
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to mark all as read.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    items,
    meta,
    isLoading,
    error,
    refresh: load,
    markAsReadLocal,
    markAllAsReadLocal,
  };
}
