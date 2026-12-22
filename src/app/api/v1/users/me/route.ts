import { setResponseHeaders } from '@/lib/util/setResponseHeaders';
import { NextRequest, NextResponse } from 'next/server';

export const GET = async (request: NextRequest) => {
  try {
    const baseUrl = (process.env.API_URL ?? '').replace(/\/$/, '');
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }
    const { headers } = await setResponseHeaders(request);

    const res = await fetch(`${baseUrl}/v1/users/me`, {
      method: 'GET',
      headers,
    });

    const contentType = res.headers.get('content-type') ?? '';
    let data: Record<string, unknown>;

    if (contentType.includes('application/json')) {
      const json = await res.json();
      const rawMessage = json?.message;
      const normalizedMessage = Array.isArray(rawMessage)
        ? rawMessage.join(', ')
        : rawMessage != null
          ? String(rawMessage)
          : res.ok
            ? 'Data retrieval successful.'
            : 'Data retrieval failed.';

      data = {
        ...json,
        message: normalizedMessage,
        success: typeof json?.success === 'boolean' ? json.success : res.ok,
      };
    } else {
      const text = await res.text();
      data = {
        message: text || 'Unexpected response from authentication server.',
        success: false,
      };
    }

    const response = NextResponse.json(data, { status: res.status });

    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const cookie of setCookies) {
      response.headers.append('Set-Cookie', cookie);
    }

    return response;
  } catch (error) {
    console.error('[GET /api/v1/users/me] Error:', error);
    return NextResponse.json(
      { message: 'Failed to retrieve data.', success: false },
      { status: 500 },
    );
  }
};
