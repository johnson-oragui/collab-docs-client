'use client';

import React, { useCallback, useEffect, useState } from 'react';

import toast from 'react-hot-toast';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';
import { useOrganisationMemberships } from '@/hooks/useOrganisationMemberships';
import {
  type IInvitationsQueryParams,
  type IOrganisationInvitation,
  type TPermissionMode,
  type TPermissionsMap,
} from '../types';
import type { IGQLPaginationMeta } from '@/lib/graphql/notifications';
import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';
import { normalizePermissionPayload } from '../helpers';
import { IMembersWorkspaceProps } from './types';
import { InviteModal } from './InviteModal/InviteModal';
import { ReassignRoleModal } from './ReassignRoleModal/ReassignRoleModal';
import { PermissionsModal } from './PermissionsModal/PermissionsModal';
import { MemberLifecycleModal } from './MemberLifecycleModal/MemberLifecycleModal';
import { InvitationTab } from './InvitationTab/InvitationTab';
import { MembersTab } from './MembersTab/MembersTab';
import { MembersWorkspaceHeader } from './MembersWorkspaceHeader/MembersWorkspaceHeader';
import { OrgRoleEnum, proxyRouteEnum } from '@/lib/enums';
import { useAppSelector } from '@/store/hooks';
import { SessionExpiredError } from '@/lib/auth/errors';

export default function MembersWorkspace({
  initialFilters,
  initialInvitations,
}: IMembersWorkspaceProps) {
  const { membershipId } = useAppSelector((state) => state.auth);
  const [tab, setTab] = useState<'invitations' | 'memberships'>('invitations');

  const [filters, setFilters] =
    useState<IInvitationsQueryParams>(initialFilters);
  const [invitations, setInvitations] = useState<IOrganisationInvitation[]>(
    initialInvitations.items,
  );
  const [invMeta, setInvMeta] = useState<IGQLPaginationMeta | null>(
    initialInvitations.meta,
  );
  const [isLoadingInv, setIsLoadingInv] = useState(false);
  const [isMutating, setIsMutating] = useState(false);

  // Invite modal state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteLastName, setInviteLastName] = useState('');
  const [inviteRole, setInviteRole] = useState<TOrgRole>('ORG_MEMBER');
  const [invitePermMode, setInvitePermMode] =
    useState<TPermissionMode>('DEFAULT');
  const [invitePermissions, setInvitePermissions] = useState<TPermissionsMap>(
    {},
  );

  const [memberEmailSearch, setMemberEmailSearch] = useState('');
  const {
    memberships,
    isLoading: isLoadingMembers,
    refresh: refreshMembers,
  } = useOrganisationMemberships(
    {
      page: 1,
      limit: 50,
      memberEmail: memberEmailSearch,
    },
    tab === 'memberships',
  );

  // Membership action modals
  const [lifecycleModal, setLifecycleModal] = useState<{
    action: 'suspend' | 'unsuspend' | 'remove';
    membershipId: string;
    memberLabel: string;
  } | null>(null);
  const [reason, setReason] = useState('');
  const [suspendedTill, setSuspendedTill] = useState('');

  // Permissions editor modal
  const [permModal, setPermModal] = useState<{
    membershipId: string;
    memberLabel: string;
    exists: boolean;
    permissions: TPermissionsMap;
  } | null>(null);

  // Reassign role modal
  const [reassignModal, setReassignModal] = useState<{
    membershipId: string;
    memberLabel: string;
    role: TOrgRole;
    permissionMode: TPermissionMode;
    permissions: TPermissionsMap;
  } | null>(null);

  const fetchInvitations = useCallback(
    async (nextFilters: IInvitationsQueryParams) => {
      setIsLoadingInv(true);
      try {
        const qs = new URLSearchParams();
        qs.set('page', String(nextFilters.page ?? 1));
        qs.set('limit', String(nextFilters.limit ?? 10));
        if (nextFilters.status) qs.set('status', nextFilters.status);
        if (nextFilters.expired) qs.set('expired', nextFilters.expired);
        if (nextFilters.expiredFrom)
          qs.set('expiredFrom', nextFilters.expiredFrom);
        if (nextFilters.expiredTo) qs.set('expiredTo', nextFilters.expiredTo);
        if (nextFilters.role) qs.set('role', nextFilters.role);
        if (nextFilters.invitationId)
          qs.set('invitationId', nextFilters.invitationId);
        if (nextFilters.email) qs.set('email', nextFilters.email);

        const res = await authorizedFetch(
          `${proxyRouteEnum.OrganisationInvitation}?${qs.toString()}`,
          { cache: 'no-store' },
        );
        const data = await res.json();
        if (!res.ok || data?.success === false) {
          throw new Error(data?.message || 'Failed to load invitations.');
        }
        setInvitations(Array.isArray(data.data) ? data.data : []);
        setInvMeta(data.meta ?? null);
      } catch (err) {
        if (err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error ? err.message : 'Unable to load invitations.',
        );
      } finally {
        setIsLoadingInv(false);
      }
    },
    [],
  );

  const loadRoleTemplatePermissions = useCallback(async (roleName: string) => {
    try {
      const res = await authorizedFetch(
        `${proxyRouteEnum.RolePermission}?role=${roleName}`,
        { cache: 'no-store' },
      );
      const data = await res.json();
      const perms = data?.data?.[0]?.permissions;
      if (perms && typeof perms === 'object') {
        return structuredClone(perms) as TPermissionsMap;
      }
    } catch (err) {
      if (err instanceof SessionExpiredError) return {};
    }
    return {};
  }, []);

  // Load template permissions when CUSTOM is selected for a non-admin role
  useEffect(() => {
    if (!inviteOpen) return;
    if (inviteRole === 'ORG_ADMIN' || invitePermMode !== 'CUSTOM') return;

    let cancelled = false;
    void loadRoleTemplatePermissions(inviteRole).then((tpl) => {
      if (!cancelled) {
        setInvitePermissions((prev) =>
          Object.keys(prev).length > 0 ? prev : tpl,
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [inviteOpen, inviteRole, invitePermMode, loadRoleTemplatePermissions]);

  const handleCreateInvitation = async (e: React.SubmitEvent) => {
    e.preventDefault();
    const permPayload = normalizePermissionPayload({
      role: inviteRole,
      permissionMode: invitePermMode,
      permissions: invitePermissions,
    });

    if (
      inviteRole !== 'ORG_ADMIN' &&
      invitePermMode === 'CUSTOM' &&
      Object.keys(permPayload.permissions ?? {}).length === 0
    ) {
      toast.error('Permissions are required when permissionMode is CUSTOM.');
      return;
    }

    setIsMutating(true);
    try {
      const res = await authorizedFetch(proxyRouteEnum.OrganisationInvitation, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          firstName: inviteFirstName.trim(),
          lastName: inviteLastName.trim(),
          role: inviteRole,
          ...permPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to send invitation.');
      }
      toast.success(data?.message || 'Invitation sent.');
      setInviteOpen(false);
      setInviteEmail('');
      setInviteFirstName('');
      setInviteLastName('');
      setInvitePermissions({});
      await fetchInvitations(filters);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Unable to invite.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleInvitationAction = async (
    invitationId: string,
    action: 'revoke' | 'resend',
  ) => {
    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `${proxyRouteEnum.OrganisationInvitation}/${encodeURIComponent(invitationId)}/${action}`,
        { method: 'POST' },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || `Failed to ${action} invitation.`);
      }
      toast.success(data?.message || `Invitation ${action}d.`);
      await fetchInvitations(filters);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleLifecycleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!lifecycleModal) return;
    if (lifecycleModal.membershipId === membershipId) {
      toast.error(`Cannot ${lifecycleModal.action} self.`);
      return;
    }

    setIsMutating(true);
    try {
      const body =
        lifecycleModal.action === 'suspend'
          ? {
              suspendedTill: new Date(suspendedTill).toISOString(),
              reason: reason.trim(),
            }
          : { reason: reason.trim() };

      const res = await authorizedFetch(
        `${proxyRouteEnum.OrganisationMembership}/${encodeURIComponent(lifecycleModal.membershipId)}/${lifecycleModal.action}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Membership update failed.');
      }
      toast.success(data?.message || 'Membership updated.');
      setLifecycleModal(null);
      setReason('');
      setSuspendedTill('');
      await refreshMembers();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const openPermissionsModal = async (
    membershipId: string,
    memberLabel: string,
  ) => {
    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `${proxyRouteEnum.OrganisationMembership}/${encodeURIComponent(membershipId)}`,
        { cache: 'no-store' },
      );
      const data = await res.json();
      const perms = (data?.data ?? {}) as TPermissionsMap;
      const hasExisting = Object.keys(perms).length > 0;
      setPermModal({
        membershipId,
        memberLabel,
        exists: hasExisting,
        permissions: perms,
      });
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error('Failed to load membership permissions.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleSavePermissions = async () => {
    if (!permModal) return;
    if (permModal.membershipId === membershipId) {
      toast.error('Cannot modify permissions for yourself.');
      return;
    }
    setIsMutating(true);
    try {
      const method = permModal.exists ? 'PATCH' : 'POST';
      const res = await authorizedFetch(
        `${proxyRouteEnum.OrganisationMembership}/${encodeURIComponent(permModal.membershipId)}/permissions`,
        {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ permissions: permModal.permissions }),
        },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to save permissions.');
      }
      toast.success(data?.message || 'Permissions saved.');
      setPermModal(null);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleReassignSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!reassignModal) return;
    if (reassignModal.membershipId === membershipId) {
      toast.error('Cannot reassign yourself.');
      return;
    }

    const permPayload = normalizePermissionPayload({
      role: reassignModal.role,
      permissionMode: reassignModal.permissionMode,
      permissions: reassignModal.permissions,
    });

    if (
      reassignModal.role !== 'ORG_ADMIN' &&
      reassignModal.permissionMode === 'CUSTOM' &&
      Object.keys(permPayload.permissions ?? {}).length === 0
    ) {
      toast.error('Permissions are required for CUSTOM mode.');
      return;
    }

    setIsMutating(true);
    try {
      const res = await authorizedFetch(
        `${proxyRouteEnum.OrganisationMembership}/${encodeURIComponent(reassignModal.membershipId)}/reassign`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: reassignModal.role,
            ...(reassignModal.role !== OrgRoleEnum.ORG_ADMIN && {
              ...permPayload,
            }),
          }),
        },
      );
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Failed to reassign role.');
      }
      toast.success(data?.message || 'Role reassigned.');
      setReassignModal(null);
      await refreshMembers();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Reassign failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const showInvitePermissions =
    inviteRole !== 'ORG_ADMIN' && invitePermMode === 'CUSTOM';

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <MembersWorkspaceHeader
        setInviteOpen={setInviteOpen}
        setTab={setTab}
        tab={tab}
      />

      {tab === 'invitations' ? (
        <InvitationTab
          fetchInvitations={fetchInvitations}
          filters={filters}
          handleInvitationAction={handleInvitationAction}
          invMeta={invMeta}
          invitations={invitations}
          isLoadingInv={isLoadingInv}
          isMutating={isMutating}
          setFilters={setFilters}
        />
      ) : (
        <MembersTab
          isLoadingMembers={isLoadingMembers}
          memberEmailSearch={memberEmailSearch}
          memberships={memberships}
          openPermissionsModal={openPermissionsModal}
          setLifecycleModal={setLifecycleModal}
          setMemberEmailSearch={setMemberEmailSearch}
          setReason={setReason}
          setReassignModal={setReassignModal}
          setSuspendedTill={setSuspendedTill}
          currentMemberId={membershipId ?? ''}
        />
      )}

      {inviteOpen && (
        <InviteModal
          handleCreateInvitation={handleCreateInvitation}
          inviteEmail={inviteEmail}
          inviteFirstName={inviteFirstName}
          inviteLastName={inviteLastName}
          invitePermMode={invitePermMode}
          invitePermissions={invitePermissions}
          inviteRole={inviteRole}
          isMutating={isMutating}
          setInviteEmail={setInviteEmail}
          setInviteFirstName={setInviteFirstName}
          setInviteLastName={setInviteLastName}
          setInviteOpen={setInviteOpen}
          setInvitePermMode={setInvitePermMode}
          setInvitePermissions={setInvitePermissions}
          setInviteRole={setInviteRole}
          showInvitePermissions={showInvitePermissions}
        />
      )}

      {/* Suspend / Unsuspend / Remove Modal */}
      {lifecycleModal && (
        <MemberLifecycleModal
          handleLifecycleSubmit={handleLifecycleSubmit}
          isMutating={isMutating}
          lifecycleModal={lifecycleModal}
          reason={reason}
          setLifecycleModal={setLifecycleModal}
          setReason={setReason}
          setSuspendedTill={setSuspendedTill}
          suspendedTill={suspendedTill}
        />
      )}

      {permModal && (
        <PermissionsModal
          handleSavePermissions={handleSavePermissions}
          isMutating={isMutating}
          permModal={permModal}
          setPermModal={setPermModal}
        />
      )}

      {reassignModal && (
        <ReassignRoleModal
          handleReassignSubmit={handleReassignSubmit}
          isMutating={isMutating}
          reassignModal={reassignModal}
          setReassignModal={setReassignModal}
        />
      )}
    </div>
  );
}
