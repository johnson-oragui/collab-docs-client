'use client';

import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { makeStore } from '@/store/store';
import { AuthSessionWatcher } from '@/components/auth/AuthSessionWatcher';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <AuthSessionWatcher />
      {children}
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
    </Provider>
  );
}
