export const protectedRouteEnum = {
  Dashboard: '/dashboard',
  Settings: '/settings',
  Docs: '/dashboard/docs',
  MembersSettings: '/settings/members',
  RolesPermissions: '/settings/security',
  SettingsBillings: '/settings/billing',
  WorkSpace: '/dashboard/workspace',
  Notification: '/dashboard/notifications',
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
  MagicLink: '/magic-link',
  MagicLinkVerify: '/magic-link-verify',
  AcceptInvitation: '/accept-invitation',
} as const;

export const proxyRouteEnum = {
  Signup: '/api/v1/auth/signup',
  Signin: '/api/v1/auth/signin',
  VerifyEmail: '/api/v1/auth/verify-email',
  VerificationEmailResend: '/api/v1/auth/verify-email-new-token',
  PasswordReset: '/api/v1/auth/password-reset',
  ForgotPassword: '/api/v1/auth/password-forgot',
  MagicLink: '/api/v1/auth/magic-link',
  MagicLinkVerify: '/api/v1/auth/magic-link-verify',
  Logout: '/api/v1/auth/signout',
  Graphql: '/api/graphql',
  UserData: '/api/v1/users/me',
  Refresh: '/api/v1/auth/refresh',
  OrganisationInvitation: '/api/v1/organisation-invitations',
  RolePermission: '/api/v1/roles-permissions',
  OrganisationMembership: '/api/v1/organisation-memberships',
} as const;

export const NotificationTypeEnum = {
  ALERT: 'ALERT',
  ANNOUNCEMENT: 'ANNOUNCEMENT',
  REMINDER: 'REMINDER',
  SYSTEM: 'SYSTEM',
} as const;

export const NotificationStatusEnum = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;

export const OrganisationMembershipStatusEnum = {
  ACTIVE: 'ACTIVE',
  PENDING: 'PENDING',
  SUSPENDED: 'SUSPENDED',
} as const;

export const InvitationStatusEnum = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REVOKED: 'REVOKED',
  EXPIRED: 'EXPIRED',
} as const;
export const OrgRoleEnum = {
  ORG_ADMIN: 'ORG_ADMIN',
  ORG_SUB_ADMIN: 'ORG_SUB_ADMIN',
  ORG_MEMBER: 'ORG_MEMBER',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;
