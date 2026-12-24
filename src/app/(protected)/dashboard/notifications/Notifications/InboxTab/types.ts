import { INotificationDraftItem } from '../types';

export interface IInboxTabProps {
  setActiveTab: (value: React.SetStateAction<'inbox' | 'manage'>) => void;

  drafts: INotificationDraftItem[];
  handleToggleUnreadOnly: (value: boolean) => void;
  unreadOnly: boolean;

  handleUpdateReadState: (ids: string[], read: boolean) => Promise<void>;
  selectedIds: string[];
  isAdmin: boolean;
  activeTab: 'inbox' | 'manage';
  refresh: () => Promise<void>;
  isMutating: boolean;
  handleMarkAllRead: () => Promise<void>;
  openCreateModal: () => void;
}
