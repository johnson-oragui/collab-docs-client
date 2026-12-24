import { INotificationItem } from '@/components/NotificationBell/types';

export interface IInboxFeedProps {
  handleUpdateReadState: (ids: string[], read: boolean) => Promise<void>;
  selectedIds: string[];
  isMutating: boolean;
  notifications: INotificationItem[];
  toggleSelectAll: () => void;
  isLoading: boolean;
  toggleSelect: (id: string) => void;
}
