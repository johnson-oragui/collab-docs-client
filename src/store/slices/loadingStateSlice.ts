import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ILoadingState {
  isOpen: boolean;
}

const initialState: ILoadingState = {
  isOpen: false,
};

const loadingStateSlice = createSlice({
  name: 'loadingState',
  initialState,
  reducers: {
    setLoadingState(state, action: PayloadAction<ILoadingState>) {
      state.isOpen = action.payload.isOpen;
    },
    clearLoadingState(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setLoadingState, clearLoadingState } = loadingStateSlice.actions;
export default loadingStateSlice.reducer;
