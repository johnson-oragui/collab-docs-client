import { IMagicLinkVerifyProps } from '../magic-link/verify/types';

export interface IResetPasswordResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

export type TResetPasswordProps = IMagicLinkVerifyProps;
