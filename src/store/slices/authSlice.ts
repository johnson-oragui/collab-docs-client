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
    setSession(state, action: PayloadAction<Partial<IAuthState>>) {
      if (action.payload.user) state.user = action.payload.user;
      if (action.payload.organisationId)
        state.organisationId = action.payload.organisationId;
      if (action.payload.organisationName)
        state.organisationName = action.payload.organisationName;
      if (action.payload.organisationRole)
        state.organisationRole = action.payload.organisationRole;
      if (action.payload.expiresAt) state.expiresAt = action.payload.expiresAt;
      if (action.payload.membershipId)
        state.membershipId = action.payload.membershipId;
    },
    clearSession(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;
