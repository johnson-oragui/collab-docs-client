export interface IAcceptInvitationClientProps {
  token: string;
}

export interface IAcceptInvitationResponse {
  success?: boolean;
  message?: string;
  data?: {
    id?: string;
    status?: string;
  };
}

export type TAcceptState = 'idle' | 'submitting' | 'accepted' | 'error';

export type TSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;
