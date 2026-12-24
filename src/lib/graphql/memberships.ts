import { OrganisationMembershipStatusEnum, proxyRouteEnum } from '../enums';
import { IGQLPaginationMeta } from './notifications';

export type TOrganisationMembershipStatus =
  (typeof OrganisationMembershipStatusEnum)[keyof typeof OrganisationMembershipStatusEnum];

export interface IGetOrganisationMembershipsInput {
  id?: string;
  limit?: number;
  memberEmail?: string;
  page?: number;
  status?: TOrganisationMembershipStatus;
  suspendedFrom?: string;
  suspendedTill?: string;
  suspendedTo?: string;
}

export interface IGQLRoleModel {
  id: string;
  name: string | null;
}

export interface IGQLUserModel {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

export interface IGQLOrganisationMembershipModel {
  id: string;
  createdAt: string | null;
  status: TOrganisationMembershipStatus | null;
  suspendedTill: string | null;
  role: IGQLRoleModel | null;
  user: IGQLUserModel | null;
}

export interface IGQLOrganisationMembershipListResponse {
  data: IGQLOrganisationMembershipModel[];
  message: string;
  meta: IGQLPaginationMeta | null;
  success: boolean;
}

export const GET_ORGANISATION_MEMBERSHIPS_QUERY = `
  query GetOrganisationMemberships($filter: GetOrganisationMembershipsInput) {
    getOrganisationMemberships(filter: $filter) {
      success
      message
      meta {
        total
        page
        limit
        totalPages
        hasNextPage
        hasPreviousPage
      }
      data {
        id
        createdAt
        status
        suspendedTill
        role {
          id
          name
        }
        user {
          id
          email
          firstName
          lastName
        }
      }
    }
  }
`;

interface IGraphQLErrorItem {
  message: string;
}

interface IGraphQLResponse<TData> {
  data?: TData;
  errors?: IGraphQLErrorItem[];
}

export async function fetchOrganisationMemberships(
  filter: IGetOrganisationMembershipsInput = {},
  signal?: AbortSignal,
): Promise<IGQLOrganisationMembershipListResponse> {
  const res = await fetch(proxyRouteEnum.Graphql, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal,
    body: JSON.stringify({
      operationName: 'GetOrganisationMemberships',
      query: GET_ORGANISATION_MEMBERSHIPS_QUERY,
      variables: {
        filter: {
          limit: filter.limit ?? 50,
          page: filter.page ?? 1,
          ...(filter.id ? { id: filter.id } : {}),
          ...(filter.memberEmail ? { memberEmail: filter.memberEmail } : {}),
          ...(filter.status ? { status: filter.status } : {}),
          ...(filter.suspendedFrom
            ? { suspendedFrom: filter.suspendedFrom }
            : {}),
          ...(filter.suspendedTill
            ? { suspendedTill: filter.suspendedTill }
            : {}),
          ...(filter.suspendedTo ? { suspendedTo: filter.suspendedTo } : {}),
        },
      },
    }),
  });

  const payload = (await res.json()) as IGraphQLResponse<{
    getOrganisationMemberships: IGQLOrganisationMembershipListResponse;
  }>;

  if (!res.ok) {
    const msg =
      payload.errors?.[0]?.message ||
      'Failed to load organisation memberships.';
    throw new Error(msg);
  }

  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message);
  }

  const result = payload.data?.getOrganisationMemberships;
  if (!result) {
    throw new Error('Empty memberships response from GraphQL server.');
  }

  if (!result.success) {
    throw new Error(result.message || 'Unable to fetch memberships.');
  }

  return result;
}
