export interface IUserDataResponse {
  data: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    profile: {
      id: string;
      bio: string | null;
      avatarUrl: string | null;
    };
    organisationMemberships: {
      id: string;
      status: string;
      role: {
        id: string;
        name: string;
      };
      organisation: { name: string; id: string };
    }[];
  };
  message: string;
  success: boolean;
}
