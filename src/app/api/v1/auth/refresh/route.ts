import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

export const dynamic = 'force-dynamic';

export const POST = async (request: NextRequest) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const cookieHeader = request.headers.get('cookie');
    if (!cookieHeader) {
      return NextResponse.json(
        { message: 'Missing refresh session cookie.', success: false },
        { status: 401 },
      );
    }

    const rawBody = await request.text();
    const refreshReason = request.headers.get('x-refresh-reason');

    const { headers: headers_ } = await setResponseHeaders(request);

    const headers: HeadersInit = {
      ...headers_,
      ...(refreshReason ? { 'X-Refresh-Reason': refreshReason } : {}),
    };

    const upstreamRes = await fetch(`${baseUrl}/v1/auth/refresh`, {
      method: 'POST',
      headers,
      ...(rawBody ? { body: rawBody } : {}),
      cache: 'no-store',
      credentials: 'include',
    });

    return relayUpstreamResponse(upstreamRes, 'Failed to refresh token.');
  } catch (error) {
    console.error('[POST /api/v1/auth/refresh] Error:', error);
    return NextResponse.json(
      { message: 'Failed to reach authentication service.', success: false },
      { status: 502 },
    );
  }
};
