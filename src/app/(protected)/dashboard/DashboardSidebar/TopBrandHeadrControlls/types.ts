import { SetStateAction } from 'react';
import { TOrgRole } from '../types';
import { INotificationItem } from '@/components/NotificationBell/types';

export interface ITopBrandHeadrControllsProps {
  isCollapsed: boolean;
  effectiveOrgName: string;
  effectiveRole: TOrgRole;
  setIsCollapsed: (value: SetStateAction<boolean>) => void;
  setIsMobileOpen: (value: SetStateAction<boolean>) => void;
  notifications: INotificationItem[];
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
  isSocketConnected: boolean;
}
