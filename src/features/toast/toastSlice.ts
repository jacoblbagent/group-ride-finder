import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { ToastItem } from '../../types';

const initialState: { items: ToastItem[] } = { items: [] };

let idCounter = 0;

export const addToast = createAsyncThunk<void, { message: string; type?: 'success' | 'error' | 'info' | 'warning'; duration?: number }>(
  'toast/add',
  async (payload, { dispatch }) => {
    const id = ++idCounter;
    const type = payload.type || 'info';
    const msg = payload.message;
    dispatch(addToastItem({ id, message: msg, type }));
    const duration = payload.duration ?? 3500;
    setTimeout(() => { dispatch(removeToastItem(id)); }, duration);
  }
);

const toastSlice = createSlice({
  name: 'toast',
  initialState,
  reducers: {
    addToastItem(state, action: PayloadAction<ToastItem>) {
      state.items.push(action.payload);
    },
    removeToastItem(state, action: PayloadAction<number>) {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToastItem, removeToastItem } = toastSlice.actions;
export default toastSlice.reducer;