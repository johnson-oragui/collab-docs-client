'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  disconnectNotificationsSocket,
  getNotificationsSocket,
  type INotificationDeliveryPayload,
  type ISubscribeAck,
  NOTIFICATION_SOCKET_EVENT,
} from '@/lib/socket/notifications-socket';

export interface IUseNotificationsSocketOptions {
  userId?: string | null;
  membershipId?: string | null;
  enabled?: boolean;
  onDelivery?: (payload: INotificationDeliveryPayload) => void;
  onRefresh?: () => void | Promise<void>;
}

export function useNotificationsSocket({
  userId,
  membershipId,
  enabled = true,
  onDelivery,
  onRefresh,
}: IUseNotificationsSocketOptions) {
  const [isConnected, setIsConnected] = useState(false);

  const seenOutboxIdsRef = useRef<Set<string>>(new Set());
  const refreshTimerRef = useRef<number | null>(null);

  const onDeliveryRef = useRef(onDelivery);
  const onRefreshRef = useRef(onRefresh);

  // Keep callback references synchronized outside render.
  useEffect(() => {
    onDeliveryRef.current = onDelivery;
    onRefreshRef.current = onRefresh;
  }, [onDelivery, onRefresh]);

  useEffect(() => {
    if (!enabled || !userId) return;

    const socket = getNotificationsSocket(userId);

    const subscribeActiveMembership = () => {
      if (!membershipId) return;

      socket.emit(
        'notifications:subscribe',
        { membershipId },
        (ack?: ISubscribeAck) => {
          if (ack?.subscribed) {
            // Room joined
          }
        },
      );
    };

    const handleConnect = () => {
      setIsConnected(true);
      subscribeActiveMembership();
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleConnectError = (err: Error) => {
      setIsConnected(false);
      console.warn('[NotificationsSocket] connect_error:', err.message);
    };

    const handleDelivery = (payload: INotificationDeliveryPayload) => {
      if (!payload) {
        console.log(
          `no payload notification event received=${NOTIFICATION_SOCKET_EVENT}`,
          JSON.stringify(payload),
        );
        return;
      }
      console.log(
        `receiving notification event=${NOTIFICATION_SOCKET_EVENT}`,
        JSON.stringify(payload),
      );

      if (
        membershipId &&
        payload.recipientMembershipId &&
        payload.recipientMembershipId !== membershipId
      ) {
        return;
      }

      if (payload.outboxId) {
        if (seenOutboxIdsRef.current.has(payload.outboxId)) return;

        seenOutboxIdsRef.current.add(payload.outboxId);

        if (seenOutboxIdsRef.current.size > 500) {
          const oldest = seenOutboxIdsRef.current.values().next().value;

          if (oldest) {
            seenOutboxIdsRef.current.delete(oldest);
          }
        }
      }

      onDeliveryRef.current?.(payload);

      toast('New workspace notification received', {
        icon: '🔔',
      });

      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }

      refreshTimerRef.current = window.setTimeout(() => {
        refreshTimerRef.current = null;
        void onRefreshRef.current?.();
      }, 300);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on(NOTIFICATION_SOCKET_EVENT, handleDelivery);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }

      // if (membershipId && socket.connected) {
      //   socket.emit('notifications:unsubscribe', { membershipId });
      // } BE already subscribes on connection

      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off(NOTIFICATION_SOCKET_EVENT, handleDelivery);
    };
  }, [enabled, userId, membershipId]);

  useEffect(() => {
    if (!userId) {
      disconnectNotificationsSocket();
    }
  }, [userId]);

  return {
    isConnected: enabled && isConnected,
  };
}
