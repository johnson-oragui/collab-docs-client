import { SetStateAction } from 'react';
import { TOrgRole } from '../types';
import { INotificationItem } from '@/components/NotificationBell/types';

export interface IHeaderProps {
  effectiveRole: TOrgRole;
  effectiveOrgName: string;
  setIsMobileOpen: (value: SetStateAction<boolean>) => void;
  notifications: INotificationItem[];
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
  isSocketConnected: boolean;
}
