import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

export const dynamic = 'force-dynamic';

export const GET = async (
  request: NextRequest,
  context: {
    params: Promise<{ token: string }>;
  },
) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { token } = await context.params;
    const trimmedToken = token?.trim();
    if (!trimmedToken) {
      return NextResponse.json(
        { message: 'Invitation token is required.', success: false },
        { status: 400 },
      );
    }

    const { headers } = await setResponseHeaders(request);

    const upstreamRes = await fetch(
      `${baseUrl}/v1/organisation-invitations/accept/${encodeURIComponent(trimmedToken)}`,
      {
        method: 'GET',
        headers,
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(upstreamRes, 'Failed to accept invitation.');
  } catch (error) {
    console.error(
      '[GET /api/v1/organisation-invitations/accept/[token]] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to reach invitation service.', success: false },
      { status: 502 },
    );
  }
};
