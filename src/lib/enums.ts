export const protectedRouteEnum = {
  Dashboard: '/dashboard',
} as const;

export const unProtectedRouteEnum = {
  Signin: '/signin',
  Signup: '/signup',
  Home: '/',
  Terms: '/terms',
  Privacy: '/privacy',
  VerifyEmail: '/verify-email',
  PasswordReset: '/reset-password',
  ForgotPassword: '/forgot-password',
} as const;

export const proxyRouteEnum = {
  Signup: '/api/v1/auth/signup',
  Signin: '/api/v1/auth/signin',
  VerifyEmail: '/api/v1/auth/verify-email',
  VerificationEmailResend: '/api/v1/auth/verify-email-new-token',
  PasswordReset: '/api/v1/auth/password-reset',
  ForgotPassword: '/api/v1/auth/password-forgot',
} as const;
