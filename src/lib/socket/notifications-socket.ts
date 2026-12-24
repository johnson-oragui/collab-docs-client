import { io, type Socket } from 'socket.io-client';

export const NOTIFICATION_SOCKET_EVENT = 'notifications:delivery';

export interface INotificationDeliveryPayload {
  outboxId: string;
  notificationId: string;
  organisationId: string | null;
  recipientMembershipId: string;
  eventType: string;
  attempt: number;
}

export interface ISubscribeAck {
  subscribed: boolean;
  room: string;
}

export interface IUnsubscribeAck {
  unsubscribed: boolean;
  room: string;
}

let notificationsSocket: Socket | null = null;
let currentUserId: string | null = null;

function getSocketBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_WS_URL?.trim()).replace(/\/$/, '');
}

export function getNotificationsSocket(userId: string): Socket {
  const baseUrl = getSocketBaseUrl();
  const target = baseUrl ? `${baseUrl}/notifications` : '/notifications';

  if (notificationsSocket && currentUserId === userId) {
    return notificationsSocket;
  }

  if (notificationsSocket) {
    notificationsSocket.disconnect();
    notificationsSocket = null;
  }

  currentUserId = userId;
  notificationsSocket = io(target, {
    autoConnect: false,
    withCredentials: true,
    transports: ['websocket', 'polling'],
    auth: { userId },
    query: { userId },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
  });

  return notificationsSocket;
}

export function disconnectNotificationsSocket(): void {
  if (notificationsSocket) {
    notificationsSocket.disconnect();
    notificationsSocket = null;
    currentUserId = null;
  }
}
