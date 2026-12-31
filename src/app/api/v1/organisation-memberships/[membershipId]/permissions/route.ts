import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = { params: Promise<{ membershipId: string }> };

async function forwardPermissions(
  request: NextRequest,
  context: RouteContext,
  method: 'POST' | 'PATCH',
) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      { message: 'Server API_URL is not configured.', success: false },
      { status: 500 },
    );
  }
  const { membershipId } = await context.params;
  const { body, headers } = await setResponseHeaders(request);
  const res = await fetch(
    `${baseUrl}/v1/organisation-memberships/${encodeURIComponent(membershipId)}/permissions`,
    {
      method,
      headers,
      body: JSON.stringify(body),
      cache: 'no-store',
    },
  );
  return relayUpstreamResponse(res, 'Failed to save membership permissions.');
}

export const POST = (req: NextRequest, ctx: RouteContext) =>
  forwardPermissions(req, ctx, 'POST');

export const PATCH = (req: NextRequest, ctx: RouteContext) =>
  forwardPermissions(req, ctx, 'PATCH');
