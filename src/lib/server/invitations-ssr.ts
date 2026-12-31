import { cookies, headers } from 'next/headers';
import { getApiBaseUrl } from './proxy-utils';

import type { IGQLPaginationMeta } from '@/lib/graphql/notifications';
import {
  IInvitationsQueryParams,
  IOrganisationInvitation,
} from '@/app/(protected)/settings/members/types';

export interface IInitialInvitationsSSRData {
  items: IOrganisationInvitation[];
  meta: IGQLPaginationMeta | null;
}

export async function fetchInitialInvitationsSSR(
  params: IInvitationsQueryParams,
): Promise<IInitialInvitationsSSRData> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return { items: [], meta: null };
  }

  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  if (!cookieHeader) {
    return { items: [], meta: null };
  }

  const hdrs = await headers();
  const qs = new URLSearchParams();
  qs.set('page', String(params.page ?? 1));
  qs.set('limit', String(params.limit ?? 10));
  if (params.status) qs.set('status', params.status);
  if (params.expired) qs.set('expired', params.expired);
  if (params.expiredFrom) qs.set('expiredFrom', params.expiredFrom);
  if (params.expiredTo) qs.set('expiredTo', params.expiredTo);
  if (params.role) qs.set('role', params.role);
  if (params.invitationId) qs.set('invitationId', params.invitationId);
  if (params.email) qs.set('email', params.email);

  try {
    const res = await fetch(
      `${baseUrl}/v1/organisation-invitations?${qs.toString()}`,
      {
        method: 'GET',
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          Cookie: cookieHeader,
          ...(hdrs.get('user-agent')
            ? { 'User-Agent': hdrs.get('user-agent')! }
            : {}),
          ...(hdrs.get('x-forwarded-for')
            ? { 'X-Forwarded-For': hdrs.get('x-forwarded-for')! }
            : {}),
        },
      },
    );

    if (!res.ok) {
      return { items: [], meta: null };
    }

    const json = await res.json();
    return {
      items: Array.isArray(json?.data) ? json.data : [],
      meta: json?.meta ?? null,
    };
  } catch {
    return { items: [], meta: null };
  }
}
