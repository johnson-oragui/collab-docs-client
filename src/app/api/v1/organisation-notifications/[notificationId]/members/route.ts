import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = { params: Promise<{ notificationId: string }> };

export const PATCH = async (request: NextRequest, context: RouteContext) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { notificationId } = await context.params;
    const { body, headers } = await setResponseHeaders(request);

    const res = await fetch(
      `${baseUrl}/v1/organisation-notifications/${encodeURIComponent(notificationId)}/members`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify(body),
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(res, 'Failed to update read status.');
  } catch (error) {
    console.error(
      '[PATCH /api/v1/organisation-notifications/:id/members] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to update read status.', success: false },
      { status: 500 },
    );
  }
};
