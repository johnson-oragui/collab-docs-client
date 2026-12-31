'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import DashboardSidebar from '../DashboardSidebar/DashboardSidebar';
import { useEffect, useState } from 'react';
import { IUserDataResponse } from './types';
import { setSession } from '@/store/slices/authSlice';
import { proxyRouteEnum } from '@/lib/enums';
import { TOrgRole } from '../DashboardSidebar/types';
import { LoadingOverlay } from '@/components/LoadingOverlay/LoadingOverlay';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';
import MissingPermissionsModal from '@/components/auth/MissingPermissions/MissingPermissionsModal';
import { authRefreshManager } from '@/lib/auth/refresh-manager';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const dispatch = useAppDispatch();
  const { user, membershipId, organisationRole } = useAppSelector(
    (state) => state.auth,
  );

  const [signoutUser, setSignoutUser] = useState(false);

  useEffect(() => {
    if (user && membershipId) return;

    authorizedFetch(proxyRouteEnum.UserData, {
      method: 'GET',
      credentials: 'include',
    })
      .then((response) => response.json())
      .then((data: IUserDataResponse) => {
        if (!data.success) return;

        const orgMembership = data.data?.organisationMemberships?.[0];

        // console.log('data: ', JSON.stringify(data));

        dispatch(
          setSession({
            organisationId: orgMembership?.organisation?.id,
            organisationName: orgMembership?.organisation?.name,
            organisationRole: orgMembership?.role?.name,
            user: {
              email: data.data?.email,
              firstName: data.data?.firstName,
              id: data.data?.id,
              lastName: data.data?.lastName,
            },
            expiresAt: null,
            membershipId: orgMembership?.id,
          }),
        );
      })
      .catch((e) => {
        console.error(e);
      });
  }, [user, dispatch, membershipId]);

  return (
    <DashboardSidebar
      role={organisationRole as TOrgRole}
      resetSetSignoutUser={() => setSignoutUser(false)}
      signoutUser={signoutUser}
    >
      <MissingPermissionsModal
        onRetry={() => {
          authRefreshManager.refreshAccessToken({ reason: 'manual' });
        }}
        onSignOut={() => {
          setSignoutUser(true);
        }}
      />
      <LoadingOverlay />
      {children}
    </DashboardSidebar>
  );
}
