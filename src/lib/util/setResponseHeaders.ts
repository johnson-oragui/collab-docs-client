import { NextRequest } from 'next/server';

export const setResponseHeaders = async (request: NextRequest) => {
  let body = { clientUserAgent: '' };
  try {
    body = await request.json();
  } catch {
    // ignore
  }

  const incomingUserAgent =
    request.headers.get('user-agent') ??
    (typeof body?.clientUserAgent === 'string' ? body.clientUserAgent : '') ??
    '';
  const forwardedFor = request.headers.get('x-forwarded-for');
  const cookieHeader = request.headers.get('cookie');

  return {
    body,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(incomingUserAgent ? { 'User-Agent': incomingUserAgent } : {}),
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      ...(forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {}),
    },
  };
};
