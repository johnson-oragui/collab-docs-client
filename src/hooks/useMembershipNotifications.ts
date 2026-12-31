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
import { fetchDraftNotifications } from '@/lib/graphql/draftNotifications';
import { INotificationDraftItem } from '@/app/(protected)/dashboard/notifications/Notifications/types';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';
import {
  MissingPermissionsError,
  SessionExpiredError,
} from '@/lib/auth/errors';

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
    isDraft: !!item.publishedAt,
  };
}

export function useMembershipNotifications(
  queryInput: IGetNotificationsQueryInput = {},
  membershipIdOption: string | null,
  draftQueryInput: Partial<IGetNotificationsQueryInput> = {},
) {
  const { membershipId: stateMembershipId } = useAppSelector(
    (state) => state.auth,
  );

  const [items, setItems] = useState<INotificationItem[]>([]);
  const [drafts, setDrafts] = useState<INotificationDraftItem[]>([]);
  const [meta, setMeta] = useState<IGQLPaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const draftAbortRef = useRef<AbortController | null>(null);
  const draftRequestIdRef = useRef(0);

  const { page, limit, type, unreadOnly, membershipId } = queryInput;
  const {
    page: draftPage,
    limit: draftLimit,
    type: draftType,
  } = draftQueryInput ?? {};

  const loadDrafts = useCallback(async () => {
    draftAbortRef.current?.abort();

    const controller = new AbortController();
    draftAbortRef.current = controller;

    const requestId = ++draftRequestIdRef.current;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchDraftNotifications(
        {
          page: draftPage,
          limit: draftLimit,
          type: draftType,
        },
        controller.signal,
      );

      if (
        controller.signal.aborted ||
        requestId !== draftRequestIdRef.current
      ) {
        return;
      }

      const data: INotificationDraftItem[] = result.data.map((d) => ({
        createdAt: d.createdAt ?? '',
        id: d.id,
        message: d.message ?? '',
        status: 'DRAFT',
        title: d.title ?? '',
        type: d.type ?? 'SYSTEM',
        draftExpiresAt: d.draftExpiresAt ?? '',
        recipientMembershipIds: d.recipients.map((r) => {
          return r.membership.id ?? '';
        }),
      }));

      setDrafts(data);
      setMeta(result.meta);
    } catch (err) {
      if (
        controller.signal.aborted ||
        requestId !== draftRequestIdRef.current ||
        (err instanceof DOMException && err.name === 'AbortError') ||
        err instanceof SessionExpiredError ||
        err instanceof MissingPermissionsError
      ) {
        return;
      }

      setError(err instanceof Error ? err.message : 'Failed to load members.');

      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load drafted notifications.';

      setError(msg);
      toast.error(msg);
    } finally {
      if (requestId === draftRequestIdRef.current) {
        draftAbortRef.current = null;
        setIsLoading(false);
      }
    }
  }, [draftPage, draftLimit, draftType]);

  const load = useCallback(async () => {
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchMembershipNotifications(
        {
          page,
          limit,
          type,
          unreadOnly,
          membershipId,
        },
        controller.signal,
      );

      if (controller.signal.aborted || requestId !== requestIdRef.current) {
        return;
      }

      setItems(result.data.map(mapMembershipNotification));
      setMeta(result.meta);
    } catch (err) {
      if (
        controller.signal.aborted ||
        requestId !== requestIdRef.current ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return;
      }

      const msg =
        err instanceof Error ? err.message : 'Failed to load notifications.';

      setError(msg);
      toast.error(msg);
    } finally {
      if (requestId === requestIdRef.current) {
        abortRef.current = null;
        setIsLoading(false);
      }
    }
  }, [page, limit, type, unreadOnly, membershipId]);

  // Fetch notifications when query parameters change.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [load]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDrafts();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      draftAbortRef.current?.abort();
    };
  }, [loadDrafts]);

  const markAsReadLocal = useCallback(async (notificationId: string) => {
    setIsUpdating(true);

    try {
      const res = await authorizedFetch(
        `/api/v1/organisation-notifications/${encodeURIComponent(notificationId)}/members`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ read: true }),
        },
      );

      const data = await res.json();

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to update read status.');
      }

      toast.success(data?.message || 'Marked 1 notification as read.');

      setItems((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to update status.',
      );
    } finally {
      setIsUpdating(false);
    }
  }, []);

  const markAllAsReadLocal = useCallback(async () => {
    const membershipId = membershipIdOption ?? stateMembershipId;

    if (!membershipId) {
      toast.error('No active membership ID found for mark-all-read.');
      return;
    }

    setIsUpdating(true);

    try {
      const res = await authorizedFetch(
        `/api/v1/organisation-notifications/memberships/${encodeURIComponent(membershipId)}/read-all`,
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
      setIsUpdating(false);
    }
  }, [membershipIdOption, stateMembershipId]);

  return {
    items,
    meta,
    isLoading: isLoading || isUpdating,
    isUpdating,
    error,
    drafts,

    loadDrafts,
    refresh: load,
    markAsReadLocal,
    markAllAsReadLocal,
    setDrafts,
  };
}
