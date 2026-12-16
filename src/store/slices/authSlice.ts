import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthState {
  user: AuthUser | null;
  organisationId: string | null;
  organisationName: string | null;
  organisationRole: string | null;
  expiresAt: string | null;
}

const initialState: AuthState = {
  user: null,
  organisationId: null,
  organisationName: null,
  organisationRole: null,
  expiresAt: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<AuthState>) {
      state.user = action.payload.user;
      state.organisationId = action.payload.organisationId;
      state.organisationName = action.payload.organisationName;
      state.organisationRole = action.payload.organisationRole;
      state.expiresAt = action.payload.expiresAt;
    },
    clearSession(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setSession, clearSession } = authSlice.actions;
export default authSlice.reducer;
