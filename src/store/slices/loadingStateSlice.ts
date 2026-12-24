import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ILoadingState {
  isOpen: boolean;
  message: string;
  subText: string;
}

const initialState: ILoadingState = {
  isOpen: false,
  message: 'Working...',
  subText: 'Please wait',
};

const loadingStateSlice = createSlice({
  name: 'loadingState',
  initialState,
  reducers: {
    setLoadingState(state, action: PayloadAction<Partial<ILoadingState>>) {
      state.isOpen =
        typeof action.payload.isOpen === 'boolean'
          ? action.payload.isOpen
          : initialState.isOpen;
      state.message = action.payload.message
        ? action.payload.message
        : initialState.message;
      state.subText = action.payload.subText
        ? action.payload.subText
        : initialState.subText;
    },
    clearLoadingState(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setLoadingState, clearLoadingState } = loadingStateSlice.actions;
export default loadingStateSlice.reducer;
