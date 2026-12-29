import { NotificationTypeEnum } from '../enums';
import { graphqlRequest } from './client';

export type TNotificationType =
  (typeof NotificationTypeEnum)[keyof typeof NotificationTypeEnum];

export interface IGetNotificationsQueryInput {
  limit?: number;
  page?: number;
  type?: TNotificationType;
}

export interface IGQLDraftNotification {
  id: string;
  message: string | null;
  draftExpiresAt: string | null;
  createdAt: string | null;
  title: string | null;
  type: TNotificationType | null;
  recipients: IGQLDraftNotificationRecipient[];
}
export interface IGQLDraftNotificationRecipient {
  id: string | null;
  membership: {
    id: string | null;
    user: {
      email: string | null;
      firstName: string | null;
      lastName: string | null;
    };
    role: { name: string | null };
  };
}

export interface IGQLPaginationMeta {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface IGQLDraftNotificationsPaginatedResponse {
  data: IGQLDraftNotification[];
  message: string;
  meta: IGQLPaginationMeta | null;
  success: boolean;
}

export const GET_DRAFT_NOTIFICATIONS_QUERY = `
  query GetNotificationDrafts($filter: GetDraftedNotificationsQueryInputDto) {
    getNotificationDrafts(filter: $filter) {
      success
      message
      data {
        id
        recipients {
          membership {
            id
            user {
              #id
              firstName
              lastName
              email
            }
            role {
              name
            }
          }
        }
        title
        message
        type
        draftExpiresAt
        createdAt
      }
      meta {
        page
        limit
        total
        totalPages
        hasNextPage
        hasPreviousPage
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

export async function fetchDraftNotifications(
  input: IGetNotificationsQueryInput = {},
  signal?: AbortSignal,
): Promise<IGQLDraftNotificationsPaginatedResponse> {
  const data = await graphqlRequest<{
    getNotificationDrafts: IGQLDraftNotificationsPaginatedResponse;
  }>({
    operationName: 'GetNotificationDrafts',
    query: GET_DRAFT_NOTIFICATIONS_QUERY,
    signal,
    fallbackErrorMessage: 'Failed to load drafted notifications.',
    variables: {
      filter: {
        limit: input.limit ?? 20,
        page: input.page ?? 1,
        ...(input.type ? { type: input.type } : {}),
      },
    },
  });

  const result = data.getNotificationDrafts;
  if (!result) {
    throw new Error(
      'Empty drafted notifications response from GraphQL server.',
    );
  }

  if (!result.success) {
    throw new Error(result.message || 'Unable to fetch drafted notifications.');
  }

  return result;
}
