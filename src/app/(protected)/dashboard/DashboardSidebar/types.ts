export interface IDashboardSidebarProps {
  children: React.ReactNode;
  orgName?: string;
  role?: TOrgRole;
  seatUsage?: { used: number; limit: number };
  onInviteMember?: () => void;
}
export type TOrgRole =
  'ORG_ADMIN' | 'ORG_SUB_ADMIN' | 'ORG_MEMBER' | 'SUPER_ADMIN';
