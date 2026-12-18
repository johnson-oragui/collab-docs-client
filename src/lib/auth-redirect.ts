import { protectedRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

const AUTH_LOOP_PATHS = new Set<string>([
  unProtectedRouteEnum.Signin,
  unProtectedRouteEnum.Signup,
]);

/**
 * Validates a post-auth redirect target so it stays same-origin and avoids
 * redirecting back into sign-in/sign-up loops.
 */
export function resolveSafeRedirectTarget(
  rawNext: string | null | undefined,
  fallback: string = protectedRouteEnum.Dashboard,
): string {
  if (!rawNext) return fallback;

  const trimmed = rawNext.trim();
  if (!trimmed) return fallback;

  // Must be a relative path starting with exactly one '/' (blocks '//evil.com' and 'https:...')
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }

  // Reject backslash tricks or control characters
  if (trimmed.includes('\\') || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') {
      return fallback;
    }

    const normalizedPath = parsed.pathname.replace(/\/+$/, '') || '/';
    if (AUTH_LOOP_PATHS.has(normalizedPath)) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
