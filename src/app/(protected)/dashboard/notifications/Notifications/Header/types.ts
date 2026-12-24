import { INotificationItem } from '@/components/NotificationBell/types';
import { IGQLPaginationMeta } from '@/lib/graphql/notifications';

export interface IHeaderProps {
  isLoading: boolean;
  isAdmin: boolean;
  meta: IGQLPaginationMeta | null;
  notifications: INotificationItem[];
  unreadCount: number;
  activeTab: 'inbox' | 'manage';
  refresh: () => Promise<void>;
  isMutating: boolean;
  handleMarkAllRead: () => Promise<void>;
  openCreateModal: () => void;
  isSocketConnected: boolean;
}
