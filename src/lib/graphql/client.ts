import { proxyRouteEnum } from '../enums';
import { authorizedFetch } from '@/lib/auth/authorized-fetch';
import {
  authRefreshManager,
  SessionExpiredError,
} from '@/lib/auth/refresh-manager';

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

function isGraphQLUnauthenticated(errors?: IGraphQLErrorItem[]): boolean {
  if (!errors?.length) return false;

  return errors.some((err) => {
    const ext = err.extensions;
    const code = ext?.code?.toUpperCase();
    const status =
      ext?.status ?? ext?.statusCode ?? ext?.originalError?.statusCode;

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
