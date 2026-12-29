import { combineReducers, type Action } from '@reduxjs/toolkit';
import authReducer from '@/store/slices/authSlice';
import loadingStateReducer from '@/store/slices/loadingStateSlice';
// import workspaceReducer from '@/store/slices/workspaceSlice';

export const RESET_ALL_STATE = 'app/resetAllState';

export function resetAllStateAction() {
  return { type: RESET_ALL_STATE } as const;
}

const appReducer = combineReducers({
  auth: authReducer,
  loadingState: loadingStateReducer,
  // workspace: workspaceReducer,
});

export type TRootState = ReturnType<typeof appReducer>;

export function rootReducer(
  state: TRootState | undefined,
  action: Action,
): TRootState {
  if (action.type === RESET_ALL_STATE) {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
}
