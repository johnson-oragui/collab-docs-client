import { NextRequest, NextResponse } from 'next/server';

export const POST = async (request: NextRequest) => {
  try {
    const body = await request.json();

    const baseUrl = process.env.API_URL.replace(/\/$/, '');
    if (!baseUrl) {
      return NextResponse.json(
        { message: 'Server API_URL is not configured.', success: false },
        { status: 500 },
      );
    }
    const incomingUserAgent =
      request.headers.get('user-agent') ??
      (typeof body?.clientUserAgent === 'string' ? body.clientUserAgent : '') ??
      '';

    const res = await fetch(`${baseUrl}/v1/auth/magic-link/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(incomingUserAgent ? { 'User-Agent': incomingUserAgent } : {}),
      },
      body: JSON.stringify(body),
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
            ? 'Magic link verification successful.'
            : 'Magic link verification failed.';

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
    console.error('[POST /api/v1/auth/magic-link-verify] Error:', error);
    return NextResponse.json(
      {
        message: 'Failed to complete Magic link verification.',
        success: false,
      },
      { status: 500 },
    );
  }
};
