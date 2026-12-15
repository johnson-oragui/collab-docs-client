import { ILoginOrganisationOption } from '../types';

export interface IOrganizationSelectStepProps {
  email: string;
  organisations: ILoginOrganisationOption[];
  selectedOrganisationId: string;
  isSubmitting: boolean;
  onSelectOrganisation: (organisationId: string) => void;
  onBack: () => void;
}
