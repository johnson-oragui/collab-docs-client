export const protectedRouteEnum = {
  Dashboard: '/dashboard',
} as const;

export const unProtectedRouteEnum = {
  Signin: '/signin',
  Signup: '/signup',
  Home: '/',
  Terms: '/terms',
  Privacy: '/privacy',
} as const;

export const proxyRouteEnum = {
  Signup: '/api/v1/auth/signup',
  Signin: '/api/v1/auth/signin',
} as const;
