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
      `${baseUrl}/v1/organisation-notifications/${encodeURIComponent(notificationId)}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify(body),
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(res, 'Failed to update draft notification.');
  } catch (error) {
    console.error(
      '[PATCH /api/v1/organisation-notifications/:id] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to update draft notification.', success: false },
      { status: 500 },
    );
  }
};

export const DELETE = async (request: NextRequest, context: RouteContext) => {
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
      `${baseUrl}/v1/organisation-notifications/${encodeURIComponent(notificationId)}`,
      {
        method: 'DELETE',
        headers,
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(res, 'Failed to delete draft notification.');
  } catch (error) {
    console.error(
      '[DELETE /api/v1/organisation-notifications/:id] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to delete draft notification.', success: false },
      { status: 500 },
    );
  }
};
