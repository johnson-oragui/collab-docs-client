import { IMissingPermissionsPayload } from './types';

export const MISSING_PERMISSIONS_EVENT = 'collabdocs:missing-permissions';
export const DEFAULT_MESSAGE =
  'Account lacks active Permission(s). Contact your Organization Admin!';

/**
 * Call from auth/login forms, authorizedFetch, or GraphQL error handlers
 * when the backend returns HTTP 424 (or GraphQL extensions.statusCode === 424).
 */
export function emitMissingPermissionsModal(
  payload: IMissingPermissionsPayload = {},
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<IMissingPermissionsPayload>(MISSING_PERMISSIONS_EVENT, {
      detail: {
        statusCode: payload.statusCode ?? 424,
        message: payload.message || DEFAULT_MESSAGE,
        source: payload.source,
      },
    }),
  );
}

/** Matches backend 424 missing-permissions responses across REST & GraphQL. */
export function isMissingPermissionsResponse(
  status?: number,
  message?: string | null,
): boolean {
  if (status === 424) return true;
  if (!message) return false;
  return message.toLowerCase().includes('account lacks active permission');
}
