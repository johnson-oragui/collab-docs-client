import { IMagicLinkVerifyProps } from '../magic-link/verify/types';

export interface IVerifyEmailResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

export type TVerificationStatus = 'verifying' | 'success' | 'error';
export type TVerifyEmailProps = IMagicLinkVerifyProps;
