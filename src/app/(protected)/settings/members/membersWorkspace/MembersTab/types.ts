import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';
import { IGQLOrganisationMembershipModel } from '@/lib/graphql/memberships';
import { TPermissionMode, TPermissionsMap } from '../../types';

export interface IMembersTabProps {
  memberEmailSearch: string;
  setMemberEmailSearch: (value: React.SetStateAction<string>) => void;
  isLoadingMembers: boolean;
  memberships: IGQLOrganisationMembershipModel[];
  openPermissionsModal: (
    membershipId: string,
    memberLabel: string,
  ) => Promise<void>;
  setReassignModal: (
    value: React.SetStateAction<{
      membershipId: string;
      memberLabel: string;
      role: TOrgRole;
      permissionMode: TPermissionMode;
      permissions: TPermissionsMap;
    } | null>,
  ) => void;
  setReason: (value: React.SetStateAction<string>) => void;
  setLifecycleModal: (
    value: React.SetStateAction<{
      action: 'suspend' | 'unsuspend' | 'remove';
      membershipId: string;
      memberLabel: string;
    } | null>,
  ) => void;
  currentMemberId: string;
  setSuspendedTill: (value: React.SetStateAction<string>) => void;
}
