export interface INotificationItem {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  isDraft: boolean;
  read: boolean;
  href?: string;
}

export interface INotificationBellProps {
  items?: INotificationItem[];
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onOpen?: () => void;
  viewAllHref?: string;
  align?: 'left' | 'right';
  size?: 'sm' | 'md';
  title?: string;
}
