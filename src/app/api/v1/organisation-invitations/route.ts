import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

// export const dynamic = 'force-dynamic';

export const GET = async (request: NextRequest) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const search = request.nextUrl.searchParams.toString();
    const url = `${baseUrl}/v1/organisation-invitations${search ? `?${search}` : ''}`;

    const { headers } = await setResponseHeaders(request);
    const res = await fetch(url, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    return relayUpstreamResponse(res, 'Failed to load invitations.');
  } catch (error) {
    console.error('[GET /api/v1/organisation-invitations] Error:', error);
    return NextResponse.json(
      { message: 'Failed to load invitations.', success: false },
      { status: 502 },
    );
  }
};

export const POST = async (request: NextRequest) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { headers, body } = await setResponseHeaders(request);

    const res = await fetch(`${baseUrl}/v1/organisation-invitations`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    return relayUpstreamResponse(res, 'Failed to send invitation.');
  } catch (error) {
    console.error('[POST /api/v1/organisation-invitations] Error:', error);
    return NextResponse.json(
      { message: 'Failed to send invitation.', success: false },
      { status: 502 },
    );
  }
};
