import { NextRequest, NextResponse } from 'next/server';

function forwardSetCookies(source: Response, target: NextResponse): void {
  const headersWithGetSetCookie = source.headers as Headers & {
    getSetCookie?: () => string[];
  };

  if (typeof headersWithGetSetCookie.getSetCookie === 'function') {
    for (const cookie of headersWithGetSetCookie.getSetCookie()) {
      target.headers.append('Set-Cookie', cookie);
    }
    return;
  }

  const singleCookie = source.headers.get('set-cookie');
  if (singleCookie) {
    target.headers.append('Set-Cookie', singleCookie);
  }
}

export const POST = async (request: NextRequest) => {
  try {
    const endpoint = process.env.API_URL?.trim()
      ? `${process.env.API_URL?.trim()?.replace(/\/$/, '')}/graphql`
      : '';

    if (!endpoint) {
      return NextResponse.json(
        { errors: [{ message: 'Server API_URL is not configured.' }] },
        { status: 500 },
      );
    }

    const rawBody = await request.text();
    const cookieHeader = request.headers.get('cookie');
    const userAgent = request.headers.get('user-agent');
    const forwardedFor = request.headers.get('x-forwarded-for');

    const upstreamRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        ...(userAgent ? { 'User-Agent': userAgent } : {}),
        ...(forwardedFor ? { 'X-Forwarded-For': forwardedFor } : {}),
      },
      body: rawBody,
      cache: 'no-store',
    });

    const text = await upstreamRes.text();
    const response = new NextResponse(text, {
      status: upstreamRes.status,
      headers: {
        'Content-Type':
          upstreamRes.headers.get('content-type') ?? 'application/json',
        'Cache-Control': 'no-store',
      },
    });

    forwardSetCookies(upstreamRes, response);
    return response;
  } catch (error) {
    console.error('[POST /api/graphql] Error:', error);
    return NextResponse.json(
      { errors: [{ message: 'Failed to reach GraphQL server.' }] },
      { status: 502 },
    );
  }
};
