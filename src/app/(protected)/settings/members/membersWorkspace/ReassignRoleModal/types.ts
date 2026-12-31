import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';
import { TPermissionMode, TPermissionsMap } from '../../types';

export interface IReassignRoleModalProps {
  isMutating: boolean;
  reassignModal: {
    membershipId: string;
    memberLabel: string;
    role: TOrgRole;
    permissionMode: TPermissionMode;
    permissions: TPermissionsMap;
  };
  setReassignModal: (
    value: React.SetStateAction<{
      membershipId: string;
      memberLabel: string;
      role: TOrgRole;
      permissionMode: TPermissionMode;
      permissions: TPermissionsMap;
    } | null>,
  ) => void;
  handleReassignSubmit: (e: React.SubmitEvent<Element>) => Promise<void>;
}
