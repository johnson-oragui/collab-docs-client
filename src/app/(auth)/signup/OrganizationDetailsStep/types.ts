import { ISignupFormData } from '../types';

export interface IOrganizationDetailsStepProps {
  formData: ISignupFormData;
  onChange: <K extends keyof ISignupFormData>(
    field: K,
    value: ISignupFormData[K],
  ) => void;
  isValid: boolean;
  isSubmitting: boolean;
  onBack: () => void;
}
