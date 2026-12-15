import { IPasswordRules, ISignupFormData } from '../types';

export interface IAccountDetailsStepProps {
  formData: ISignupFormData;
  onChange: <K extends keyof ISignupFormData>(
    field: K,
    value: ISignupFormData[K],
  ) => void;
  passwordRules: IPasswordRules;
  passwordsMatch: boolean;
  strengthScore: number;
  isValid: boolean;
  onNext: () => void;
}
