import { NotificationTypeEnum, proxyRouteEnum } from '../enums';

export type TNotificationType =
  (typeof NotificationTypeEnum)[keyof typeof NotificationTypeEnum];

export interface IGetNotificationsQueryInput {
  limit?: number;
  membershipId?: string;
  page?: number;
  type?: TNotificationType;
  unreadOnly?: boolean;
}

export interface IGQLMembershipNotification {
  id: string;
  isRead: boolean | null;
  membershipId: string | null;
  message: string | null;
  publishedAt: string | null;
  readAt: string | null;
  recipientId: string | null;
  title: string | null;
  type: TNotificationType | null;
}

export interface IGQLPaginationMeta {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface IGQLMembershipNotificationsPaginatedResponse {
  data: IGQLMembershipNotification[];
  message: string;
  meta: IGQLPaginationMeta | null;
  success: boolean;
}

export const GET_MEMBERSHIP_NOTIFICATIONS_QUERY = `
  query GetMembershipNotifications($filter: GetNotificationsQueryInputDto) {
    getMembershipNotifications(filter: $filter) {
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
        isRead
        membershipId
        message
        publishedAt
        readAt
        recipientId
        title
        type
      }
    }
  }
`;

export interface IGraphQLErrorItem {
  message: string;
}

export interface IGraphQLResponse<TData> {
  data?: TData;
  errors?: IGraphQLErrorItem[];
}

export async function fetchMembershipNotifications(
  input: IGetNotificationsQueryInput = {},
  signal?: AbortSignal,
): Promise<IGQLMembershipNotificationsPaginatedResponse> {
  const res = await fetch(proxyRouteEnum.Graphql, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal,
    body: JSON.stringify({
      operationName: 'GetMembershipNotifications',
      query: GET_MEMBERSHIP_NOTIFICATIONS_QUERY,
      variables: {
        filter: {
          limit: input.limit ?? 20,
          page: input.page ?? 1,
          ...(input.membershipId ? { membershipId: input.membershipId } : {}),
          ...(input.type ? { type: input.type } : {}),
          ...(input.unreadOnly !== undefined
            ? { unreadOnly: input.unreadOnly }
            : {}),
        },
      },
    }),
  });

  const payload = (await res.json()) as IGraphQLResponse<{
    getMembershipNotifications: IGQLMembershipNotificationsPaginatedResponse;
  }>;

  if (!res.ok) {
    const msg =
      payload.errors?.[0]?.message ||
      'Failed to load membership notifications.';
    throw new Error(msg);
  }

  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message);
  }

  const result = payload.data?.getMembershipNotifications;
  if (!result) {
    throw new Error('Empty notifications response from GraphQL server.');
  }

  if (!result.success) {
    throw new Error(result.message || 'Unable to fetch notifications.');
  }

  return result;
}
