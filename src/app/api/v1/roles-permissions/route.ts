import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

export const dynamic = 'force-dynamic';

export const GET = async (request: NextRequest) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { headers } = await setResponseHeaders(request);

    const search = request.nextUrl.searchParams.toString();
    // console.log('search: ', search);
    const url = search
      ? `${baseUrl}/v1/roles-permissions/single?${search?.trim()} : ''}`
      : `${baseUrl}/v1/roles-permissions`;
    const res = await fetch(url, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    return relayUpstreamResponse(res, 'Failed to fetch role permissions.');
  } catch (error) {
    console.error('[GET /api/v1/roles-permissions] Error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch role permissions.', success: false },
      { status: 502 },
    );
  }
};
