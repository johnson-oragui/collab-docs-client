export type UserT = {
  email: string;
  id: string;
  firstName: string;
  lastName: string;
  profile?: {
    id: string;
    bio?: null | string;
    avatarUrl?: null | string;
  };
  organisationId: string;
  organisationName: string;
  organisationRole: 'ORG_ADMIN' | 'ORG_MEMBER' | 'ORG_SUB_ADMIN';
};
