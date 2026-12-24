import { INotificationDraftItem } from '../types';

export interface IDraftsManagementProps {
  drafts: INotificationDraftItem[];
  openCreateModal: () => void;
  isMutating: boolean;
  handlePublishDraft: (id: string) => void;
  handleDeleteDraft: (id: string) => void;
  openEditModal: (draft: INotificationDraftItem) => void;
}
