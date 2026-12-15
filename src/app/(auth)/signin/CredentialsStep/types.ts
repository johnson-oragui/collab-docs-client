export interface ISigninFormState {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface ICredentialsStepProps {
  formData: ISigninFormState;
  isLoading: boolean;
  onChange: <K extends keyof ISigninFormState>(
    field: K,
    value: ISigninFormState[K],
  ) => void;
}
