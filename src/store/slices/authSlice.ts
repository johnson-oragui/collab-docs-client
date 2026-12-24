import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface IAuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface IAuthState {
  user: IAuthUser | null;
  membershipId: string | null;
  organisationId: string | null;
  organisationName: string | null;
  organisationRole: string | null; // ORG_ADMIN, ORG_SUB_ADMIN, ORG_MEMBER, SUPER_ADMIN
  expiresAt: string | null;
}

const initialState: IAuthState = {
  user: null,
  organisationId: null,
  organisationName: null,
  organisationRole: null,
  expiresAt: null,
  membershipId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<IAuthState>) {
      state.user = action.payload.user;
      state.organisationId = action.payload.organisationId;
      state.organisationName = action.payload.organisationName;
      state.organisationRole = action.payload.organisationRole;
      state.expiresAt = action.payload.expiresAt;
      state.membershipId = action.payload.membershipId;
    },
    clearSession(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;
