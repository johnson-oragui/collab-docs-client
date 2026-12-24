import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import loadingStateReducer from './slices/loadingStateSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      loadingState: loadingStateReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
