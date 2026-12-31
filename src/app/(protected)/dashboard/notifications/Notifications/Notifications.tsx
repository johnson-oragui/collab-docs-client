'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppSelector } from '@/store/hooks';
import { useMembershipNotifications } from '@/hooks/useMembershipNotifications';
import type { INotificationDraftItem, TNotificationStatus } from './types';
import { TNotificationType } from '@/lib/graphql/notifications';
import { NotificationStatusEnum, NotificationTypeEnum } from '@/lib/enums';
import RecipientMemberPicker from '@/components/MemberPicker/MemberPicker';
import { Header } from './Header/Header';
import { InboxTab } from './InboxTab/InboxTab';
import { InboxFeed } from './InboxFeed/InboxFeed';
import { DraftsManagement } from './DraftsManagement/DraftsManagement';
import PaginationControls from './PaginationControls/PaginationControls';
import { useNotificationsSocket } from '@/hooks/useNotificationsSocket';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';

const NOTIFICATION_TYPES: TNotificationType[] =
  Object.values(NotificationTypeEnum);

export default function Notifications() {
  // TODO: prevent fetching of drafted notifications for non-privileged
  const { organisationRole, membershipId, user } = useAppSelector(
    (state) => state.auth,
  );
  const isAdmin =
    organisationRole === 'ORG_ADMIN' || organisationRole === 'SUPER_ADMIN';

  const [activeTab, setActiveTab] = useState<'inbox' | 'manage'>('inbox');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isMutating, setIsMutating] = useState(false);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingDraft, setEditingDraft] =
    useState<INotificationDraftItem | null>(null);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<TNotificationType>(
    NotificationTypeEnum.ANNOUNCEMENT,
  );
  const [status, setStatus] = useState<TNotificationStatus>(
    NotificationStatusEnum.DRAFT,
  );

  const [recipientMembershipIds, setRecipientMembershipIds] = useState<
    string[]
  >([]);

  const {
    items: notifications,
    meta,
    isLoading,
    refresh,
    drafts,
    setDrafts,
    loadDrafts,
  } = useMembershipNotifications(
    {
      page,
      limit,
      unreadOnly: unreadOnly || undefined,
    },
    membershipId,
    { limit: 20, page: 1, type: undefined },
  );

  const activeMembershipId = useMemo(() => {
    if (membershipId) return membershipId;
    const withMembership = notifications as Array<
      (typeof notifications)[number] & { membershipId?: string | null }
    >;
    return withMembership.find((n) => n.membershipId)?.membershipId ?? null;
  }, [notifications, membershipId]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const { isConnected } = useNotificationsSocket({
    userId: user?.id,
    membershipId: activeMembershipId,
    enabled: activeTab === 'inbox' && page === 1,
    onRefresh: refresh,
  });

  const networkRequestAbortRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    const handlePageHide = () => {
      if (
        networkRequestAbortRef.current &&
        !networkRequestAbortRef.current.signal.aborted
      ) {
        networkRequestAbortRef.current.abort();
      }
    };

    window.addEventListener('pagehide', handlePageHide);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      if (
        networkRequestAbortRef.current &&
        !networkRequestAbortRef.current.signal.aborted
      ) {
        networkRequestAbortRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'inbox' && !drafts.length) {
      loadDrafts();
    }
  }, [activeTab, drafts.length, loadDrafts]);

  const handlePageChange = (nextPage: number) => {
    setSelectedIds([]);
    setPage(nextPage);
  };

  const handleLimitChange = (nextLimit: number) => {
    setSelectedIds([]);
    setLimit(nextLimit);
    setPage(1);
  };

  const handleToggleUnreadOnly = (nextUnreadOnly: boolean) => {
    setSelectedIds([]);
    setUnreadOnly(nextUnreadOnly);
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === notifications.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notifications.map((n) => n.id));
    }
  };

  const openCreateModal = () => {
    setEditingDraft(null);
    setTitle('');
    setMessage('');
    setType('ANNOUNCEMENT');
    setStatus(NotificationStatusEnum.DRAFT);
    setIsComposerOpen(true);
    setRecipientMembershipIds([]);
  };

  const openEditModal = (draft: INotificationDraftItem) => {
    setEditingDraft(draft);
    setTitle(draft.title);
    setMessage(draft.message);
    setType(draft.type);
    setStatus(NotificationStatusEnum.DRAFT);
    setIsComposerOpen(true);
    setRecipientMembershipIds(draft.recipientMembershipIds ?? []);
  };

  // Mark one or many notifications read/unread
  const handleUpdateReadState = async (ids: string[], read: boolean) => {
    if (ids.length === 0 || isMutating) return;
    const [primaryId, ...restIds] = ids;

    if (
      networkRequestAbortRef.current &&
      !networkRequestAbortRef.current.signal.aborted
    ) {
      networkRequestAbortRef.current.abort();
    }

    const controller = new AbortController();
    networkRequestAbortRef.current = controller;

    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `/api/v1/organisation-notifications/${encodeURIComponent(primaryId)}/members`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            read,
            notificationIds: restIds,
          }),
          credentials: 'include',
        },
      );
      const data = await res.json();

      if (!isMountedRef.current || controller.signal.aborted) return;

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to update read status.');
      }

      toast.success(
        data?.message ||
          `Marked ${ids.length} notification(s) as ${read ? 'read' : 'unread'}.`,
      );
      setSelectedIds([]);
      await refresh();
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      toast.error(
        error instanceof Error ? error.message : 'Unable to update status.',
      );
    } finally {
      if (networkRequestAbortRef.current === controller) {
        networkRequestAbortRef.current = null;
      }
      setIsMutating(false);
    }
  };

  // Mark all as read for active membership
  const handleMarkAllRead = async () => {
    if (!activeMembershipId) {
      toast.error('No active membership ID found for mark-all-read.');
      return;
    }

    if (
      networkRequestAbortRef.current &&
      !networkRequestAbortRef.current.signal.aborted
    ) {
      networkRequestAbortRef.current.abort();
    }

    const controller = new AbortController();
    networkRequestAbortRef.current = controller;

    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `/api/v1/organisation-notifications/memberships/${encodeURIComponent(activeMembershipId)}/read-all`,
        { method: 'PATCH', credentials: 'include' },
      );
      const data = await res.json();

      if (!isMountedRef.current || controller.signal.aborted) return;

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to mark all as read.');
      }

      toast.success(data?.message || 'All notifications marked as read.');
      setSelectedIds([]);
      await refresh();
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      toast.error(
        error instanceof Error ? error.message : 'Unable to mark all as read.',
      );
    } finally {
      if (networkRequestAbortRef.current === controller) {
        networkRequestAbortRef.current = null;
      }
      setIsMutating(false);
    }
  };

  // Create or update notification (Admins only)
  const handleSubmitComposer = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error('Title and message are required.');
      return;
    }

    if (
      networkRequestAbortRef.current &&
      !networkRequestAbortRef.current.signal.aborted
    ) {
      networkRequestAbortRef.current.abort();
    }

    const controller = new AbortController();
    networkRequestAbortRef.current = controller;

    setIsMutating(true);

    try {
      if (editingDraft) {
        const res = await authorizedFetch(
          `/api/v1/organisation-notifications/${encodeURIComponent(editingDraft.id)}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: title.trim(),
              message: message.trim(),
              type,
              recipientMembershipIds,
            }),
            credentials: 'include',
          },
        );
        const data = await res.json();

        if (!isMountedRef.current || controller.signal.aborted) return;

        if (!res.ok || data?.success === false) {
          throw new Error(data?.message || 'Failed to update draft.');
        }

        setDrafts((prev) =>
          prev.map((d) =>
            d.id === editingDraft.id
              ? {
                  ...d,
                  title: data?.data?.title ?? title.trim(),
                  message: data?.data?.message ?? message.trim(),
                  type,
                  recipientMembershipIds,
                }
              : d,
          ),
        );
        toast.success(data?.message || 'Notification updated successfully.');
      } else {
        const res = await authorizedFetch(
          '/api/v1/organisation-notifications',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: title.trim(),
              message: message.trim(),
              type,
              status,
              recipientMembershipIds,
            }),
            credentials: 'include',
          },
        );
        const data = await res.json();

        if (!isMountedRef.current || controller.signal.aborted) return;

        if (!res.ok || data?.success === false) {
          throw new Error(data?.message || 'Failed to create notification.');
        }

        const created = data?.data;
        if (created?.id) {
          setDrafts((prev) => [
            {
              id: created.id,
              title: title.trim(),
              message: message.trim(),
              type,
              status: created.status ?? status,
              createdAt: created.createdAt ?? new Date().toISOString(),
              draftExpiresAt: created.draftExpiresAt ?? null,
              publishedAt: created.publishedAt ?? null,
              recipientMembershipIds,
            },
            ...prev,
          ]);
        }

        toast.success(data?.message || 'Notification created successfully.');
        if ((created?.status ?? status) === 'PUBLISHED') {
          await refresh();
          return;
        }
        await loadDrafts();
      }

      setIsComposerOpen(false);
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      toast.error(
        error instanceof Error ? error.message : 'Unable to save notification.',
      );
    } finally {
      if (networkRequestAbortRef.current === controller) {
        networkRequestAbortRef.current = null;
      }
      setIsMutating(false);
    }
  };

  const handlePublishDraft = async (draftId: string) => {
    if (
      networkRequestAbortRef.current &&
      !networkRequestAbortRef.current.signal.aborted
    ) {
      networkRequestAbortRef.current.abort();
    }

    const controller = new AbortController();
    networkRequestAbortRef.current = controller;

    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `/api/v1/organisation-notifications/${encodeURIComponent(draftId)}/publish`,
        { method: 'POST', credentials: 'include' },
      );
      const data = await res.json();

      if (!isMountedRef.current || controller.signal.aborted) return;

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to publish draft.');
      }

      setDrafts((prev) =>
        prev.map((d) =>
          d.id === draftId
            ? {
                ...d,
                status: 'PUBLISHED',
                publishedAt: new Date().toISOString(),
              }
            : d,
        ),
      );
      toast.success(data?.message || 'Notification published.');
      await refresh();
      await loadDrafts();
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }
      toast.error(
        error instanceof Error ? error.message : 'Unable to publish draft.',
      );
    } finally {
      if (networkRequestAbortRef.current === controller) {
        networkRequestAbortRef.current = null;
      }
      setIsMutating(false);
    }
  };

  const handleDeleteDraft = async (draftId: string) => {
    if (
      networkRequestAbortRef.current &&
      !networkRequestAbortRef.current.signal.aborted
    ) {
      networkRequestAbortRef.current.abort();
    }

    const controller = new AbortController();
    networkRequestAbortRef.current = controller;

    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `/api/v1/organisation-notifications/${encodeURIComponent(draftId)}`,
        { method: 'DELETE' },
      );
      const data = await res.json();

      if (!isMountedRef.current || controller.signal.aborted) return;

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to delete draft.');
      }

      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      toast.success(data?.message || 'Draft deleted.');
    } catch (error) {
      if (
        !isMountedRef.current ||
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return;
      }

      toast.error(
        error instanceof Error ? error.message : 'Unable to delete draft.',
      );
    } finally {
      if (networkRequestAbortRef.current === controller) {
        networkRequestAbortRef.current = null;
      }

      setIsMutating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Header
        activeTab={activeTab}
        handleMarkAllRead={handleMarkAllRead}
        isAdmin={isAdmin}
        isLoading={isLoading}
        isMutating={isMutating}
        meta={meta}
        notifications={notifications}
        openCreateModal={openCreateModal}
        refresh={async () => {
          if (activeTab === 'manage') {
            return await loadDrafts();
          }
          await refresh();
        }}
        unreadCount={unreadCount}
        isSocketConnected={isConnected}
      />

      <section className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-5">
        <InboxTab
          activeTab={activeTab}
          drafts={drafts}
          handleMarkAllRead={handleMarkAllRead}
          handleUpdateReadState={handleUpdateReadState}
          isAdmin={isAdmin}
          isMutating={isMutating}
          openCreateModal={openCreateModal}
          refresh={refresh}
          selectedIds={selectedIds}
          setActiveTab={setActiveTab}
          handleToggleUnreadOnly={handleToggleUnreadOnly}
          unreadOnly={unreadOnly}
        />

        {activeTab === 'inbox' && (
          <>
            <InboxFeed
              handleUpdateReadState={handleUpdateReadState}
              isLoading={isLoading}
              isMutating={isMutating}
              notifications={notifications}
              selectedIds={selectedIds}
              toggleSelect={toggleSelect}
              toggleSelectAll={toggleSelectAll}
            />

            <PaginationControls
              meta={meta}
              page={page}
              limit={limit}
              disabled={isLoading || isMutating}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
            />
          </>
        )}

        {activeTab === 'manage' && isAdmin && (
          <DraftsManagement
            drafts={drafts}
            handleDeleteDraft={handleDeleteDraft}
            handlePublishDraft={handlePublishDraft}
            isMutating={isMutating}
            openCreateModal={openCreateModal}
            openEditModal={openEditModal}
          />
        )}
      </section>

      {isComposerOpen && isAdmin && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            editingDraft ? 'Edit Draft Notification' : 'New Notification'
          }
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSubmitComposer}
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">
                {editingDraft ? 'Edit Draft' : 'Create Notification'}
              </h2>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="w-9 h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center text-slate-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Scheduled maintenance window"
                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500">
                Message
              </label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="System maintenance will occur tonight from 02:00 to 03:00 UTC."
                className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl px-4 py-2.5 text-sm outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as TNotificationType)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl px-4 py-2.5 text-sm outline-none"
                >
                  {NOTIFICATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {!editingDraft && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as TNotificationStatus)
                    }
                    className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500 rounded-2xl px-4 py-2.5 text-sm outline-none"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                  </select>
                </div>
              )}
            </div>
            <RecipientMemberPicker
              selectedIds={recipientMembershipIds}
              onChange={setRecipientMembershipIds}
              statusFilter="ACTIVE"
              disabled={isMutating}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isMutating}
                className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-60"
              >
                {isMutating && <Loader2 size={14} className="animate-spin" />}
                {editingDraft ? 'Save Draft' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
