export type TVerifyStage = 'verifying' | 'selecting-org' | 'success' | 'error';
export interface IMagicLinkVerifyProps {
  token: string;
  authFlow: string;
}
