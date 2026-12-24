import { TOrgRole } from '../../DashboardSidebar/types';

export interface IDashboardDoc {
  id: string;
  title: string;
  updatedAt: string;
  status: 'Draft' | 'In Review' | 'Published';
  editorsCount: number;
  assignedToMe?: boolean;
}

export interface IOrgDashboardProps {
  role: TOrgRole;
  userName: string;
  seatUsage?: { used: number; limit: number };
  storageLabel?: string;
  docs: IDashboardDoc[];
  onCreateDoc?: () => void;
  onInviteMember?: () => void;
}
