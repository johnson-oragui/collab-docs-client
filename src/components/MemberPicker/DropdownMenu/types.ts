import { IGQLOrganisationMembershipModel } from '@/lib/graphql/memberships';
import { SetStateAction } from 'react';

export interface IDropdownMenuProps {
  search: string;
  isLoading: boolean;
  setSearch: (value: SetStateAction<string>) => void;
  selectAllFiltered: () => void;
  selectedIds: string[];
  filteredMemberships: IGQLOrganisationMembershipModel[];
  clearAll: () => void;
  getMemberDisplayName(member: IGQLOrganisationMembershipModel): string;
  error: string;
  toggleId: (id: string) => void;
  refresh: (emailValue?: string) => Promise<void>;
}
