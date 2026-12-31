import { IGQLPaginationMeta } from '@/lib/graphql/notifications';
import { IInvitationsQueryParams, IOrganisationInvitation } from '../../types';

export interface IInvitationTabProps {
  filters: IInvitationsQueryParams;
  isLoadingInv: boolean;
  isMutating: boolean;
  invitations: IOrganisationInvitation[];
  fetchInvitations: (nextFilters: IInvitationsQueryParams) => Promise<void>;
  setFilters: (value: React.SetStateAction<IInvitationsQueryParams>) => void;
  handleInvitationAction: (
    invitationId: string,
    action: 'revoke' | 'resend',
  ) => Promise<void>;

  invMeta: IGQLPaginationMeta | null;
}
