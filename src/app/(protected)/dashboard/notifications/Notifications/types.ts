import { TNotificationType } from '@/lib/graphql/notifications';

export type TNotificationStatus = 'DRAFT' | 'PUBLISHED';

export interface ICreateNotificationPayload {
  title: string;
  message: string;
  type: TNotificationType;
  status: TNotificationStatus;
  recipientMembershipIds: string[];
}

export interface IUpdateNotificationPayload {
  title?: string;
  message?: string;
  type?: TNotificationType;
  recipientMembershipIds?: string[];
}

export interface IMarkNotificationReadPayload {
  read: boolean;
  notificationIds: string[];
}

export interface INotificationDraftItem {
  id: string;
  title: string;
  message: string;
  type: TNotificationType;
  status: TNotificationStatus;
  createdAt: string;
  draftExpiresAt?: string | null;
  publishedAt?: string | null;
  recipientMembershipIds?: string[];
}
