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

export interface ILoginSuccessData {
  requiresOrganisationSelection: false;
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  organisationId: string;
  organisationName: string;
  organisationRole: string;
}

export interface ILoginResponse {
  success: boolean;
  message: string;
  data: ILoginSelectionData | ILoginSuccessData | null;
}
