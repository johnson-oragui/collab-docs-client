import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = { params: Promise<{ notificationId: string }> };

export const POST = async (request: NextRequest, context: RouteContext) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { notificationId } = await context.params;

    const { headers } = await setResponseHeaders(request);

    const res = await fetch(
      `${baseUrl}/v1/organisation-notifications/${encodeURIComponent(notificationId)}/publish`,
      {
        method: 'POST',
        headers,
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(res, 'Failed to publish notification.');
  } catch (error) {
    console.error(
      '[POST /api/v1/organisation-notifications/:id/publish] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to publish notification.', success: false },
      { status: 500 },
    );
  }
};
