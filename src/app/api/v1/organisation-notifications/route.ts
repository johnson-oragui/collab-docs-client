import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

export const POST = async (request: NextRequest) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { body, headers } = await setResponseHeaders(request);
    const res = await fetch(`${baseUrl}/v1/organisation-notifications`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    return relayUpstreamResponse(res, 'Failed to create notification.');
  } catch (error) {
    console.error('[POST /api/v1/organisation-notifications] Error:', error);
    return NextResponse.json(
      { message: 'Failed to create notification.', success: false },
      { status: 500 },
    );
  }
};
