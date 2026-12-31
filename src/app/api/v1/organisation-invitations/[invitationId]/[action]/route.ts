import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, relayUpstreamResponse } from '@/lib/server/proxy-utils';
import { setResponseHeaders } from '@/lib/util/setResponseHeaders';

type RouteContext = {
  params: Promise<{ invitationId: string; action: string }>;
};

const ALLOWED_ACTIONS = new Set(['revoke', 'resend']);

export const POST = async (request: NextRequest, context: RouteContext) => {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }

    const { invitationId, action } = await context.params;
    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json(
        { message: 'Unsupported invitation action.', success: false },
        { status: 400 },
      );
    }

    const { headers } = await setResponseHeaders(request);

    const res = await fetch(
      `${baseUrl}/v1/organisation-invitations/${encodeURIComponent(invitationId)}/${action}`,
      {
        method: 'POST',
        headers,
        cache: 'no-store',
      },
    );

    return relayUpstreamResponse(res, `Failed to ${action} invitation.`);
  } catch (error) {
    console.error(
      '[POST /api/v1/organisation-invitations/:id/:action] Error:',
      error,
    );
    return NextResponse.json(
      { message: 'Failed to process invitation action.', success: false },
      { status: 502 },
    );
  }
};
