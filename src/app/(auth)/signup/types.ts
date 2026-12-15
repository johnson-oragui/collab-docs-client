export interface ISignupFormData {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  confirmPassword: string;
  organisationName: string;
  organisationEmail: string;
  organisationDescription: string;
  acceptTerms: boolean;
}

export interface IPasswordRules {
  length: boolean;
  upper: boolean;
  lower: boolean;
  digit: boolean;
  special: boolean;
}

export interface ISignupResponse {
  message: string;
  success: boolean;
  data: null | {
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
    };
    organisation: {
      id: string;
      name: string;
      email: string;
      slug: string;
    };
    membership: {
      role: string;
      status: string;
    };
  };
}
