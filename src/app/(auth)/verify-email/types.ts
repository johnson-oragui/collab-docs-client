export interface IVerifyEmailResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

export type TVerificationStatus = 'verifying' | 'success' | 'error';
