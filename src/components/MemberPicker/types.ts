import { TOrganisationMembershipStatus } from '@/lib/graphql/memberships';

export interface IRecipientMemberPickerProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  statusFilter?: TOrganisationMembershipStatus;
  disabled?: boolean;
  label?: string;
}
