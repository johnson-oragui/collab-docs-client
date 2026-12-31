'use client';

import MissingPermissionsModal from '@/components/auth/MissingPermissions/MissingPermissionsModal';
import { ReactNode } from 'react';

const AuthLayoutClient = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <MissingPermissionsModal onRetry={() => {}} />
      {children}
    </>
  );
};

export default AuthLayoutClient;
