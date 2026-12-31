import { OrgRoleEnum } from '@/lib/enums';

export interface IDashboardSidebarProps {
  children: React.ReactNode;
  orgName?: string;
  role?: TOrgRole;
  seatUsage?: { used: number; limit: number };
  onInviteMember?: () => void;
  signoutUser?: boolean;
  resetSetSignoutUser?: () => void;
}
export type TOrgRole = (typeof OrgRoleEnum)[keyof typeof OrgRoleEnum];
