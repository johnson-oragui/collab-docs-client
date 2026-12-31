import { OrgRoleEnum } from '@/lib/enums';
import { TOrgRole } from '../../dashboard/DashboardSidebar/types';
import { TPermissionMode, TPermissionsMap } from './types';

/** Enforces ORG_ADMIN restriction and DEFAULT/NONE vs CUSTOM rules. */
export function normalizePermissionPayload(params: {
  role: TOrgRole;
  permissionMode: TPermissionMode;
  permissions?: TPermissionsMap;
}): {
  permissionMode: TPermissionMode;
  permissions?: TPermissionsMap;
} {
  if (params.role === 'ORG_ADMIN') {
    return { permissionMode: 'DEFAULT' };
  }
  if (params.permissionMode === 'CUSTOM') {
    return {
      permissionMode: 'CUSTOM',
      permissions: params.permissions ?? {},
    };
  }
  return { permissionMode: params.permissionMode };
}

export const ROLES: TOrgRole[] = [
  OrgRoleEnum.ORG_MEMBER,
  OrgRoleEnum.ORG_SUB_ADMIN,
  OrgRoleEnum.ORG_ADMIN,
];
export const PERMISSION_MODES: TPermissionMode[] = [
  'DEFAULT',
  'CUSTOM',
  'NONE',
];
