import {
  emitMissingPermissionsModal,
  isMissingPermissionsResponse,
} from '@/components/auth/MissingPermissions/helpers';
import { proxyRouteEnum } from '../enums';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';
import { authRefreshManager } from '@/lib/auth/refresh-manager';
import { MissingPermissionsError, SessionExpiredError } from '../auth/errors';

export interface IGraphQLErrorExtensions {
  code?: string;
  status?: number;
  statusCode?: number;
  originalError?: {
    statusCode?: number;
    message?: string;
  };
}

export interface IGraphQLErrorItem {
  message: string;
  extensions?: IGraphQLErrorExtensions;
}

export interface IGraphQLResponse<TData> {
  data?: TData;
  errors?: IGraphQLErrorItem[];
}

export interface IGraphQLRequestOptions<TVariables> {
  operationName: string;
  query: string;
  variables?: TVariables;
  signal?: AbortSignal;
  fallbackErrorMessage?: string;
}

function getGraphQLErrorStatus(err: IGraphQLErrorItem): number | undefined {
  const ext = err.extensions;
  return ext?.status ?? ext?.statusCode ?? ext?.originalError?.statusCode;
}

function findMissingPermissionsError(
  errors?: IGraphQLErrorItem[],
): IGraphQLErrorItem | undefined {
  if (!errors?.length) return undefined;

  return errors.find((err) => {
    const status = getGraphQLErrorStatus(err);
    const code = err.extensions?.code?.toUpperCase();
    return (
      status === 424 ||
      code === 'FAILED_DEPENDENCY' ||
      isMissingPermissionsResponse(status, err.message)
    );
  });
}

function isGraphQLUnauthenticated(errors?: IGraphQLErrorItem[]): boolean {
  if (!errors?.length) return false;

  return errors.some((err) => {
    const ext = err.extensions;
    const code = ext?.code?.toUpperCase();
    const status = getGraphQLErrorStatus(err);

    if (
      code === 'UNAUTHENTICATED' ||
      code === 'UNAUTHORIZED' ||
      status === 401
    ) {
      return true;
    }

    const msg = err.message.toLowerCase();
    return msg.includes('unauthorized') || msg.includes('unauthenticated');
  });
}

async function parseGraphQLPayload<TData>(
  res: Response,
): Promise<IGraphQLResponse<TData>> {
  try {
    return (await res.json()) as IGraphQLResponse<TData>;
  } catch {
    return {};
  }
}

export async function graphqlRequest<
  TData,
  TVariables extends Record<string, unknown> = Record<string, unknown>,
>(
  options: IGraphQLRequestOptions<TVariables>,
  hasRetriedGraphQLAuth = false,
): Promise<TData> {
  const {
    operationName,
    query,
    variables,
    signal,
    fallbackErrorMessage = 'GraphQL request failed.',
  } = options;

  const res = await authorizedFetch(proxyRouteEnum.Graphql, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal,
    body: JSON.stringify({
      operationName,
      query,
      variables,
    }),
  });

  const payload = await parseGraphQLPayload<TData>(res);

  // HTTP 424 missing-permissions handling (no 401 refresh/logout)
  const gql424 = findMissingPermissionsError(payload.errors);
  if (
    res.status === 424 ||
    gql424 ||
    isMissingPermissionsResponse(res.status, payload.errors?.[0]?.message)
  ) {
    const message =
      gql424?.message ||
      payload.errors?.[0]?.message ||
      'Account lacks active Permission(s). Contact your Organization Admin!';

    emitMissingPermissionsModal({
      statusCode: 424,
      message,
      source: `graphql:${operationName}`,
    });
    throw new MissingPermissionsError(message);
  }

  // Handle HTTP 200 GraphQL responses that carry an UNAUTHENTICATED extension
  if (!hasRetriedGraphQLAuth && isGraphQLUnauthenticated(payload.errors)) {
    if (signal?.aborted) {
      throw new DOMException('The operation was aborted.', 'AbortError');
    }

    await authRefreshManager.refreshAccessToken({ reason: 'reactive-401' });
    return graphqlRequest<TData, TVariables>(options, true);
  }

  if (!res.ok) {
    throw new Error(payload.errors?.[0]?.message || fallbackErrorMessage);
  }

  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message);
  }

  if (!payload.data) {
    throw new Error(fallbackErrorMessage);
  }

  return payload.data;
}

export { SessionExpiredError };
