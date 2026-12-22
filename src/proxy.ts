import { NextRequest, NextResponse } from 'next/server';
import { decodeJwt, JWTPayload } from 'jose';
import { protectedRouteEnum, unProtectedRouteEnum } from '@/lib/enums';

const PROTECTED_PATHS = Object.values(protectedRouteEnum) as string[];
const AUTH_REDIRECT_PATHS: string[] = [
  unProtectedRouteEnum.Signin,
  unProtectedRouteEnum.Signup,
];
const UNPROTECTED_PATHS = Object.values(unProtectedRouteEnum) as string[];

function matchesPath(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function isPayloadExpired(payload: JWTPayload): boolean {
  if (typeof payload.exp !== 'number') return true;
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowInSeconds;
}

function hasUsableToken(token: string | undefined): boolean {
  if (!token) return false;

  const issuer = process.env.JWT_ISSUER;
  const audience = process.env.JWT_AUDIENCE;

  try {
    const payload = decodeJwt(token);
    if (isPayloadExpired(payload)) return false;
    if (issuer && payload.iss !== issuer) return false;
    if (audience) {
      const aud = payload.aud;
      const matchesAud = Array.isArray(aud)
        ? aud.includes(audience)
        : aud === audience;
      if (!matchesAud) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const accessCookieName = process.env.AUTH_TOKEN_NAME || 'access_token';
  const refreshCookieName =
    process.env.AUTH_REFRESH_TOEN_NAME ||
    process.env.AUTH_REFRESH_TOKEN_NAME ||
    'refresh_token';

  const accessToken = request.cookies.get(accessCookieName)?.value;
  const refreshToken = request.cookies.get(refreshCookieName)?.value;

  const isProtected = matchesPath(pathname, PROTECTED_PATHS);
  const isAuthPage = matchesPath(pathname, AUTH_REDIRECT_PATHS);

  const accessUsable = hasUsableToken(accessToken);
  // refresh token not jwt
  const refreshUsable = Boolean(refreshToken);

  if (isAuthPage && (accessUsable || refreshUsable)) {
    return NextResponse.redirect(
      new URL(protectedRouteEnum.Dashboard, request.url),
    );
  }

  if (isProtected && !accessUsable && !refreshUsable) {
    const signinUrl = new URL(unProtectedRouteEnum.Signin, request.url);
    signinUrl.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(signinUrl);
  }

  if (UNPROTECTED_PATHS.includes(pathname) && (accessUsable || refreshUsable)) {
    const dashboardUrl = new URL(protectedRouteEnum.Dashboard, request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|eot|css|js|map)$).*)',
  ],
};
