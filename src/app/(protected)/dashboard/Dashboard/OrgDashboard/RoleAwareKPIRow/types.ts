import { IDashboardDoc } from '../types';

export interface IRoleAwareKPIRowProps {
  isOwnerOrAdmin: boolean;
  docs: IDashboardDoc[];
  seatUsage: {
    used: number;
    limit: number;
  };
  storageLabel: string;
}
