import { NextResponse } from 'next/server';

export function getApiBaseUrl(): string {
  return (process.env.API_URL ?? '').replace(/\/$/, '');
}

export async function relayUpstreamResponse(
  res: Response,
  fallbackMessage: string,
): Promise<NextResponse> {
  const contentType = res.headers.get('content-type') ?? '';
  let data: Record<string, unknown>;

  if (contentType.includes('application/json')) {
    const json = await res.json();
    const rawMsg = json?.message;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(', ')
      : rawMsg != null
        ? String(rawMsg)
        : fallbackMessage;

    data = {
      ...json,
      message,
      success: typeof json?.success === 'boolean' ? json.success : res.ok,
    };
  } else {
    const text = await res.text();
    data = {
      message: text || fallbackMessage,
      success: res.ok,
    };
  }

  const response = NextResponse.json(data, { status: res.status });
  response.headers.set('Cache-Control', 'no-store');

  const setCookies = res.headers.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    response.headers.append('Set-Cookie', cookie);
  }

  return response;
}
