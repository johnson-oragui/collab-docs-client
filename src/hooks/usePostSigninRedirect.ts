'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { protectedRouteEnum } from '@/lib/enums';
import { resolveSafeRedirectTarget } from '@/lib/auth-redirect';

export function usePostSigninRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawNext = searchParams.get('next');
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
