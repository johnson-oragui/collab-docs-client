'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import { authRefreshManager } from '@/lib/auth/refresh-manager';

export function AuthSessionWatcher() {
  const store = useAppStore();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const expiresAt = useAppSelector((s) => s.auth.expiresAt);

  useEffect(() => {
    authRefreshManager.bindStore(dispatch, store.getState);
  }, [store, dispatch]);

  useEffect(() => {
    if (!Boolean(user)) {
      authRefreshManager.clearTimer();
      return;
    }
    authRefreshManager.scheduleFromState();
  }, [Boolean(user), expiresAt]);

  return null;
}
