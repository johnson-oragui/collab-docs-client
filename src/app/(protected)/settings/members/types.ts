import { InvitationStatusEnum } from '@/lib/enums';
import { TOrgRole } from '../../dashboard/DashboardSidebar/types';

export type TPermissionMode = 'DEFAULT' | 'CUSTOM' | 'NONE';
export type TInvitationStatus =
  (typeof InvitationStatusEnum)[keyof typeof InvitationStatusEnum];

export type TPermissionActions = Record<string, boolean>;
export type TPermissionsMap = Record<string, TPermissionActions>;

export interface IInvitationUserSummary {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
}

export interface IOrganisationInvitation {
  id: string;
  createdAt: string;
  updatedAt: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  expiresAt?: string | null;
  revokedAt?: string | null;
  resentAt?: string | null;
  status: TInvitationStatus;
  permissionMode: TPermissionMode;
  role?: { name?: string | null } | null;
  invitedBy?: IInvitationUserSummary | null;
  revokedBy?: IInvitationUserSummary | null;
}

export interface IInvitationsQueryParams {
  page?: number;
  limit?: number;
  status?: TInvitationStatus | '';
  expired?: '' | 'true' | 'false';
  expiredFrom?: string;
  expiredTo?: string;
  role?: string;
  invitationId?: string;
  email?: string;
}

export interface ICreateInvitationPayload {
  email: string;
  firstName: string;
  lastName: string;
  role: TOrgRole;
  permissionMode: TPermissionMode;
  permissions?: TPermissionsMap;
}

export interface IReassignRolePayload {
  role: TOrgRole;
  permissionMode: TPermissionMode;
  permissions?: TPermissionsMap;
}

export interface IRolePermissionsRecord {
  id: string;
  name: string;
  description?: string | null;
  permissions: TPermissionsMap;
}
