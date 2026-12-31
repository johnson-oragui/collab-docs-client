import { SessionExpiredError } from './errors';
import { authRefreshManager } from './refresh-manager';

/**
 * To be used by all client fetch of protected components
 * @param input
 * @param init
 * @param hasRetried
 * @returns
 */
export async function authorizedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
  hasRetried = false,
): Promise<Response> {
  const response = await fetch(input, {
    ...init,
    credentials: init.credentials ?? 'include',
  });

  if (response.status !== 401 || hasRetried) {
    return response;
  }

  try {
    await authRefreshManager.refreshAccessToken({ reason: 'reactive-401' });
  } catch (err) {
    if (err instanceof SessionExpiredError) {
      throw err;
    }
    return response;
  }

  return authorizedFetch(input, init, true);
}
