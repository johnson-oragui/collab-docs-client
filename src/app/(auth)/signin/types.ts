export interface ILoginPayload {
  email: string;
  password: string;
  organisationId?: string;
  rememberMe?: boolean;
}

export interface ILoginOrganisationOption {
  organisationId: string;
  organisationName: string;
  role: string;
}

export interface ILoginSelectionData {
  requiresOrganisationSelection: true;
  organisations: ILoginOrganisationOption[];
}

export interface ILoginUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface ILoginSuccessData {
  requiresOrganisationSelection: boolean;
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: ILoginUser;
  organisationId: string;
  organisationName: string;
  organisationRole: string;
  membershipId: string;
}

export interface ILoginResponse {
  success: boolean;
  message: string;
  data: ILoginSelectionData | ILoginSuccessData | null;
}
