import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = {
  params: Promise<{ membershipId: string; action: string }>;
};

const ALLOWED_PATCH_ACTIONS = new Set([
  'remove',
  'suspend',
  'unsuspend',
  'reassign',
]);

export const PATCH = async (request: NextRequest, context: RouteContext) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { membershipId, action } = await context.params;
    if (!ALLOWED_PATCH_ACTIONS.has(action)) {
      return NextResponse.json(
        { message: 'Unsupported membership action.', success: false },
        { status: 400 },
      );
    }

    const { headers, body } = await setResponseHeaders(request);
    const res = await fetch(
      `${baseUrl}/v1/organisation-memberships/${encodeURIComponent(membershipId)}/${action}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify(body),
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(res, `Failed to ${action} membership.`);
  } catch (error) {
    console.error(
      '[PATCH /api/v1/organisation-memberships/:id/:action] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to update membership.', success: false },
      { status: 502 },
    );
  }
};
