import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = { params: Promise<{ membershipId: string }> };

export const GET = async (request: NextRequest, context: RouteContext) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }
    const { membershipId } = await context.params;
    const { headers } = await setResponseHeaders(request);
    const res = await fetch(
      `${baseUrl}/v1/organisation-memberships/${encodeURIComponent(membershipId)}`,
      {
        method: 'GET',
        headers,
        cache: 'no-store',
      },
    );
    return relayUpstreamResponse(
      res,
      'Failed to fetch membership permissions.',
    );
  } catch (error) {
    console.error(
      '[PATCH /api/v1/organisation-memberships/:membershipId] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to get membership permissions.', success: false },
      { status: 502 },
    );
  }
};
