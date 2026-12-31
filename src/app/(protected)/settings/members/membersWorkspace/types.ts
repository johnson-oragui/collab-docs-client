import { IGQLPaginationMeta } from '@/lib/graphql/notifications';
import { IInvitationsQueryParams, IOrganisationInvitation } from '../types';

export interface IMembersWorkspaceProps {
  initialFilters: IInvitationsQueryParams;
  initialInvitations: {
    items: IOrganisationInvitation[];
    meta: IGQLPaginationMeta | null;
  };
}
