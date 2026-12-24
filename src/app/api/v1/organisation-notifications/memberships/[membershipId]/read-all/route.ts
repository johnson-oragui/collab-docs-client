import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = { params: Promise<{ membershipId: string }> };

export const PATCH = async (request: NextRequest, context: RouteContext) => {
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
      `${baseUrl}/v1/organisation-notifications/memberships/${encodeURIComponent(membershipId)}/read-all`,
      {
        method: 'PATCH',
        headers,
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(
      res,
      'Failed to mark all notifications as read.',
    );
  } catch (error) {
    console.error(
      '[PATCH /api/v1/organisation-notifications/memberships/:membershipId/read-all] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to mark all notifications as read.', success: false },
      { status: 500 },
    );
  }
};
