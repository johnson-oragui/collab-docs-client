'use client';

import { useRouter } from 'next/navigation';
import { protectedRouteEnum } from '@/lib/enums';
import { resolveSafeRedirectTarget } from '@/lib/auth/auth-redirect';

export function usePostSigninRedirect(rawNext?: string) {
  const router = useRouter();

  const redirectTarget = resolveSafeRedirectTarget(
    rawNext,
    protectedRouteEnum.Dashboard,
  );

  const redirectAfterSignin = () => {
    router.push(redirectTarget);
    router.refresh();
  };

  return { redirectTarget, redirectAfterSignin };
}
